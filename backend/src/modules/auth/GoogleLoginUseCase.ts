import { OAuth2Client } from "google-auth-library";
import crypto from "crypto";
import { config } from "../../config";
import { PasswordService } from "../../services/PasswordService";
import type { AuthRepository } from "./AuthRepository";
import { startTwoFactor, updatePushTokenIfChanged, type TwoFactorChallenge } from "./authFlows";

const googleClient = new OAuth2Client(config.google.clientId);

export class MissingGoogleTokenError extends Error {}
/** Payload/userinfo came back without an email — 400, same message on both the idToken and accessToken paths. */
export class GoogleIdentityMissingEmailError extends Error {}
/** The accessToken itself was rejected by Google's userinfo endpoint — 401, distinct from a missing email. */
export class GoogleAccessTokenInvalidError extends Error {}
export class UnverifiedGoogleEmailError extends Error {}
export class AccountBlockedError extends Error {}
export class UserCreationFailedError extends Error {}

interface GoogleIdentity {
  email: string;
  name?: string;
  picture?: string;
}

async function resolveIdentityFromIdToken(idToken: string): Promise<GoogleIdentity> {
  // A malformed/expired idToken throws from inside verifyIdToken itself —
  // deliberately left uncaught here so the controller's message-sniffing
  // catch block (matching the google-auth-library's own error text) still
  // sees the original error, same as before this was extracted.
  const ticket = await googleClient.verifyIdToken({ idToken, audience: config.google.clientId });
  const payload = ticket.getPayload();

  if (!payload || !payload.email) {
    throw new GoogleIdentityMissingEmailError();
  }
  if (!payload.email_verified) {
    throw new UnverifiedGoogleEmailError();
  }

  return { email: payload.email, name: payload.name, picture: payload.picture };
}

async function resolveIdentityFromAccessToken(accessToken: string): Promise<GoogleIdentity> {
  const googleRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!googleRes.ok) {
    throw new GoogleAccessTokenInvalidError();
  }

  const userInfo = (await googleRes.json()) as {
    email?: string;
    name?: string;
    picture?: string;
    email_verified?: boolean | string;
  };

  if (!userInfo.email) {
    throw new GoogleIdentityMissingEmailError();
  }
  if (userInfo.email_verified === false || userInfo.email_verified === "false") {
    throw new UnverifiedGoogleEmailError();
  }

  return { email: userInfo.email, name: userInfo.name, picture: userInfo.picture };
}

export class GoogleLoginUseCase {
  constructor(private readonly repository: AuthRepository) {}

  async execute(input: {
    idToken?: string;
    accessToken?: string;
    expoPushToken?: string;
  }): Promise<TwoFactorChallenge> {
    if (!input.idToken && !input.accessToken) {
      throw new MissingGoogleTokenError();
    }

    const identity = input.idToken
      ? await resolveIdentityFromIdToken(input.idToken)
      : await resolveIdentityFromAccessToken(input.accessToken!);

    let user = await this.repository.findByEmail(identity.email);

    if (!user) {
      // Gerar senha aleatória (o usuário nunca vai usá-la, pois usa Google).
      const randomPassword = crypto.randomBytes(32).toString("hex");
      const passwordHash = await PasswordService.hash(randomPassword);

      await this.repository.runInTransaction(async (trx) => {
        const userId = await this.repository.createUser(trx, {
          email: identity.email.toLowerCase().trim(),
          password_hash: passwordHash,
          name: identity.name || identity.email.split("@")[0],
          country: null,
          phone: null,
          phone_country_code: null,
          expo_push_token: null,
          avatar_url: identity.picture || null,
          email_verified_at: new Date(), // Google já verifica o email
        });

        await this.repository.createUserProfile(trx, userId);
        await this.repository.createUserPreferences(trx, userId);
        await this.repository.createFreeSubscription(trx, userId);
      });

      user = await this.repository.findByEmail(identity.email);
    }

    if (!user) {
      throw new UserCreationFailedError();
    }

    // Contas bloqueadas não podem logar nem por Google.
    if (user.blocked_at) {
      throw new AccountBlockedError();
    }

    await updatePushTokenIfChanged(this.repository, user, input.expoPushToken);

    // 2FA obrigatório: o Google valida a identidade, mas os tokens JWT da
    // aplicação só saem depois do código OTP ser confirmado.
    return startTwoFactor(user);
  }
}
