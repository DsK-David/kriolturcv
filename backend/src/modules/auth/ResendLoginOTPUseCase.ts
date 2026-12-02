import { config } from "../../config";
import { LoginSessionService } from "../../services/LoginSessionService";
import { OTPService } from "../../services/OTPService";
import type { AuthRepository } from "./AuthRepository";
import { deliverOTP } from "./authFlows";

export class InvalidLoginSessionError extends Error {}
export class UserNotFoundError extends Error {}

export class ResendLoginOTPUseCase {
  constructor(private readonly repository: AuthRepository) {}

  async execute(input: { loginToken: string }) {
    const session = await LoginSessionService.validate(input.loginToken);
    if (!session) {
      throw new InvalidLoginSessionError();
    }

    const user = await this.repository.findById(session.user_id);
    if (!user) {
      throw new UserNotFoundError();
    }

    // Gera novo OTP (o OTPService invalida o anterior do mesmo tipo).
    const code = await OTPService.generateOTP(user.id, "login");
    const expiresAt = await LoginSessionService.extend(session.id);

    await deliverOTP(user, code, "login");

    return {
      loginToken: input.loginToken,
      expiresAt: expiresAt.toISOString(),
      ...(config.showDebugOtp && { code }),
    };
  }
}
