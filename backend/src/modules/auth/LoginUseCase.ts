import { config } from "../../config";
import { PasswordService } from "../../services/PasswordService";
import type { AuthRepository } from "./AuthRepository";
import { issueTokens, startTwoFactor, updatePushTokenIfChanged, type TwoFactorChallenge } from "./authFlows";
import { toPublicUser } from "./auth.types";

export class InvalidCredentialsError extends Error {}
export class AccountBlockedError extends Error {}
export class AdminAccessDeniedError extends Error {}

export interface LoginInput {
  email: string;
  password: string;
  expoPushToken?: string;
  panel?: string;
  ipAddress: string;
}

export type LoginResult =
  | { requires2FA: false; user: ReturnType<typeof toPublicUser>; accessToken: string; refreshToken: string }
  | TwoFactorChallenge;

export class LoginUseCase {
  constructor(private readonly repository: AuthRepository) {}

  async execute(input: LoginInput): Promise<LoginResult> {
    const user = await this.repository.findByEmail(input.email);

    if (!user) {
      await this.repository.logLoginAttempt({ email: input.email, ipAddress: input.ipAddress, successful: false });
      throw new InvalidCredentialsError();
    }

    const passwordMatch = await PasswordService.compare(input.password, user.password_hash);
    if (!passwordMatch) {
      await this.repository.logLoginAttempt({ userId: user.id, email: input.email, ipAddress: input.ipAddress, successful: false });
      throw new InvalidCredentialsError();
    }

    if (user.blocked_at) {
      throw new AccountBlockedError();
    }

    // O painel admin manda panel="admin" nessa mesma rota (compartilhada com
    // o mobile). Corta aqui, antes do OTP: sem isso, a senha certa de um
    // usuário comum dispara push de 2FA no telefone dele por causa de um
    // login que nunca vai ser aceito no backoffice.
    if (input.panel === "admin" && user.role !== "admin") {
      throw new AdminAccessDeniedError();
    }

    // Atualizar push token antes do 2FA, para que o push do OTP chegue ao
    // dispositivo correto — inclusive no primeiro login.
    await updatePushTokenIfChanged(this.repository, user, input.expoPushToken);

    // kriolturcv roda com REQUIRE_2FA=false por padrão (ver config/index.ts)
    // — sem isso, emite os tokens direto, sem o passo de OTP por push.
    if (!config.requireTwoFactor) {
      const tokens = await issueTokens(this.repository, user);

      await this.repository.logLoginAttempt({ userId: user.id, email: user.email, ipAddress: input.ipAddress, successful: true });

      return { requires2FA: false, user: toPublicUser(user), ...tokens };
    }

    // 2FA obrigatório: nunca emitir tokens antes da confirmação do código.
    return startTwoFactor(user);
  }
}
