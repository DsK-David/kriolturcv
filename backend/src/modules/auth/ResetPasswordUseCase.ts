import { OTPService } from "../../services/OTPService";
import { PasswordService } from "../../services/PasswordService";
import type { AuthRepository } from "./AuthRepository";

export class InvalidPasswordError extends Error {
  constructor(public readonly errors: string[]) {
    super("Senha inválida");
  }
}
export class InvalidResetCodeError extends Error {
  constructor(message = "Código inválido ou expirado") {
    super(message);
  }
}

export class ResetPasswordUseCase {
  constructor(private readonly repository: AuthRepository) {}

  async execute(input: { email: string; code: string; newPassword: string }): Promise<void> {
    const passwordValidation = PasswordService.validate(input.newPassword);
    if (!passwordValidation.valid) {
      throw new InvalidPasswordError(passwordValidation.errors);
    }

    const user = await this.repository.findByEmail(input.email.toLowerCase());
    if (!user) {
      // Same "invalid or expired code" message a real code-mismatch would
      // get — doesn't reveal whether the email exists.
      throw new InvalidResetCodeError();
    }

    const otpResult = await OTPService.verifyOTP(user.id, input.code, "reset_password");
    if (!otpResult.valid) {
      await OTPService.incrementAttempts(user.id, "reset_password");
      throw new InvalidResetCodeError(otpResult.message);
    }

    const hashedPassword = await PasswordService.hash(input.newPassword);
    await this.repository.updatePassword(user.id, hashedPassword);

    // Revogar todos os refresh tokens do usuário (forçar novo login).
    await this.repository.revokeAllRefreshTokensForUser(user.id);
  }
}
