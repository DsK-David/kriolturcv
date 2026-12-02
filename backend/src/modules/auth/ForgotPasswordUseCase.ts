import { config } from "../../config";
import { OTPService } from "../../services/OTPService";
import type { AuthRepository } from "./AuthRepository";
import { deliverOTP } from "./authFlows";

export class ForgotPasswordUseCase {
  constructor(private readonly repository: AuthRepository) {}

  /** Always resolves the same shape — never reveals whether the email exists. */
  async execute(email: string): Promise<{ code?: string; userId?: number }> {
    const user = await this.repository.findByEmail(email.toLowerCase());
    if (!user) {
      return {};
    }

    const code = await OTPService.generateOTP(user.id, "reset_password");
    await deliverOTP(user, code, "reset_password");

    // Opt-in explícito, nunca baseado na ausência de NODE_ENV=production (um
    // NODE_ENV mal configurado em prod não deve vazar o código).
    return config.showDebugOtp ? { code, userId: user.id } : {};
  }
}
