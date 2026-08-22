import { db } from "../database/connection";
import { TokenService } from "./TokenService";
import { config } from "../config";

interface OTPCode {
  id: number;
  user_id: number;
  code: string;
  type: "login" | "verify_phone" | "verify_email" | "reset_password";
  expires_at: Date;
  used_at: Date | null;
  attempts: number;
  created_at: Date;
  updated_at: Date;
}

export class OTPService {
  static async generateOTP(
    userId: number,
    type: "login" | "verify_phone" | "verify_email" | "reset_password"
  ): Promise<string> {
    // Invalidar códigos antigos do mesmo tipo
    await db("otp_codes")
      .where({ user_id: userId, type })
      .whereNull("used_at")
      .update({ used_at: new Date() });

    const code = TokenService.generateOTP();
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + config.otp.expirationMinutes);

    await db("otp_codes").insert({
      user_id: userId,
      code,
      type,
      expires_at: expiresAt,
    });

    return code;
  }

  static async verifyOTP(
    userId: number,
    code: string,
    type: "login" | "verify_phone" | "verify_email" | "reset_password"
  ): Promise<{ valid: boolean; message?: string }> {
    const otpRecord = await db<OTPCode>("otp_codes")
      .where({
        user_id: userId,
        code,
        type,
      })
      .whereNull("used_at")
      .first();

    if (!otpRecord) {
      return { valid: false, message: "Código inválido ou já utilizado" };
    }

    // Verificar tentativas
    if (otpRecord.attempts >= config.otp.maxAttempts) {
      return { valid: false, message: "Número máximo de tentativas excedido" };
    }

    // Verificar expiração
    if (new Date() > new Date(otpRecord.expires_at)) {
      await db("otp_codes")
        .where({ id: otpRecord.id })
        .update({ used_at: new Date() });
      return { valid: false, message: "Código expirado" };
    }

    // Marcar como usado
    await db("otp_codes")
      .where({ id: otpRecord.id })
      .update({ used_at: new Date() });

    return { valid: true };
  }

  static async incrementAttempts(
    userId: number,
    type: "login" | "verify_phone" | "verify_email" | "reset_password"
  ): Promise<void> {
    // Incrementa no registro ativo do usuário/tipo, não no código informado —
    // um código errado nunca bate com {user_id, code}, então o brute-force
    // nunca era contabilizado.
    await db("otp_codes")
      .where({ user_id: userId, type })
      .whereNull("used_at")
      .increment("attempts", 1);
  }

  static async cleanupExpiredOTPs(): Promise<void> {
    await db("otp_codes").where("expires_at", "<", new Date()).del();
  }
}
