import { LoginSessionService } from "../../services/LoginSessionService";
import { OTPService } from "../../services/OTPService";
import type { AuthRepository } from "./AuthRepository";
import { issueTokens } from "./authFlows";
import { toPublicUser } from "./auth.types";

export class InvalidLoginSessionError extends Error {}
export class InvalidOTPError extends Error {
  constructor(message: string) {
    super(message);
  }
}
export class UserNotFoundError extends Error {}
export class AccountBlockedError extends Error {}

export class VerifyLoginOTPUseCase {
  constructor(private readonly repository: AuthRepository) {}

  async execute(input: { loginToken: string; code: string; ipAddress: string }) {
    // Sessão de login pendente — garante que o código foi precedido de uma
    // senha válida e impede enumeração por userId arbitrário.
    const session = await LoginSessionService.validate(input.loginToken);
    if (!session) {
      throw new InvalidLoginSessionError();
    }

    const verification = await OTPService.verifyOTP(session.user_id, input.code, "login");
    if (!verification.valid) {
      await OTPService.incrementAttempts(session.user_id, "login");
      throw new InvalidOTPError(verification.message ?? "Código inválido ou expirado");
    }

    const user = await this.repository.findById(session.user_id);
    if (!user) {
      throw new UserNotFoundError();
    }

    // Re-checar bloqueio: a conta pode ter sido bloqueada entre o login e o OTP.
    if (user.blocked_at) {
      throw new AccountBlockedError();
    }

    await LoginSessionService.useById(session.id);
    const tokens = await issueTokens(this.repository, user);

    await this.repository.logLoginAttempt({ userId: user.id, email: user.email, ipAddress: input.ipAddress, successful: true });

    return { user: toPublicUser(user), ...tokens };
  }
}
