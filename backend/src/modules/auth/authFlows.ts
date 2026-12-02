import type { Knex } from "knex";
import { config } from "../../config";
import { LoginSessionService } from "../../services/LoginSessionService";
import { OTPService } from "../../services/OTPService";
import { pushNotificationService } from "../../services/PushNotificationService";
import { TokenService } from "../../services/TokenService";
import type { AuthRepository } from "./AuthRepository";
import type { AuthTokens, User } from "./auth.types";

/**
 * Shared building blocks reused by several use cases (register, login,
 * verify-OTP, Google login) — kept as plain functions rather than one more
 * class layer, since none of this needs its own state or interface.
 */

/**
 * Issues access + refresh tokens and persists the refresh token. Used by
 * register, OTP verification, and token refresh. Pass `trx` when the caller
 * already has an open transaction (e.g. register, so user+profile+token are
 * one atomic unit) — otherwise this opens its own.
 */
export async function issueTokens(
  repository: AuthRepository,
  user: Pick<User, "id" | "email">,
  trx?: Knex.Transaction
): Promise<AuthTokens> {
  const accessToken = TokenService.generateAccessToken({ userId: user.id, email: user.email });
  const refreshToken = TokenService.generateRefreshToken({ userId: user.id, email: user.email });

  const tokenHash = TokenService.hashToken(refreshToken);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  if (trx) {
    await repository.saveRefreshToken(trx, { userId: user.id, tokenHash, expiresAt });
  } else {
    await repository.runInTransaction(async (newTrx) => {
      await repository.saveRefreshToken(newTrx, { userId: user.id, tokenHash, expiresAt });
    });
  }

  return { accessToken, refreshToken };
}

/**
 * Delivers an OTP code (login 2FA or password reset) by push notification.
 * When SMTP is added, email goes here as a fallback. In dev without push,
 * the code is only reachable via SHOW_DEBUG_OTP.
 */
export async function deliverOTP(user: User, code: string, context: "login" | "reset_password"): Promise<void> {
  if (user.expo_push_token && pushNotificationService.isValidPushToken(user.expo_push_token)) {
    try {
      await pushNotificationService.sendOTPNotification(user.expo_push_token, code);
      return;
    } catch (error) {
      console.error(`[OTP:${context}] Falha ao enviar push do código:`, error);
    }
  }

  if (config.showDebugOtp) {
    console.log(`[OTP:${context}] (dev) Código para ${user.email}: ${code}`);
  } else {
    console.warn(`[OTP:${context}] Usuário id ${user.id} sem push token e sem SMTP configurado — não é possível entregar o código.`);
  }
}

export interface TwoFactorChallenge {
  requires2FA: true;
  loginToken: string;
  expiresAt: string;
  email: string;
  code?: string;
}

/** Starts 2FA for a user already authenticated by password or Google. Never issues tokens. */
export async function startTwoFactor(user: User): Promise<TwoFactorChallenge> {
  const code = await OTPService.generateOTP(user.id, "login");
  const { token: loginToken, expiresAt } = await LoginSessionService.create(user.id);

  await deliverOTP(user, code, "login");

  return {
    requires2FA: true,
    loginToken,
    expiresAt: expiresAt.toISOString(),
    email: user.email,
    // Opt-in explícito via SHOW_DEBUG_OTP — nunca baseado em NODE_ENV.
    ...(config.showDebugOtp && { code }),
  };
}

export async function updatePushTokenIfChanged(repository: AuthRepository, user: User, expoPushToken: string | undefined): Promise<void> {
  if (expoPushToken && expoPushToken !== user.expo_push_token) {
    await repository.updatePushToken(user.id, expoPushToken);
  }
}
