import { db } from "../database/connection";
import { config } from "../config";
import crypto from "crypto";

interface LoginSession {
  id: number;
  user_id: number;
  login_token_hash: string;
  expires_at: Date;
  used_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

/**
 * Sessões de login pendentes — usadas para amarrar o fluxo de 2FA:
 * o /auth/login valida a senha e devolve um loginToken opaco (aleatório),
 * que só pode ser trocado por tokens JWT em /auth/verify-otp após o código
 * OTP ser confirmado. O token nunca expõe o userId, então não dá pra varrer
 * contas alheias pela API.
 */
export class LoginSessionService {
  static expirationMinutes(): number {
    return config.loginSession.expirationMinutes;
  }

  static async create(
    userId: number
  ): Promise<{ token: string; expiresAt: Date }> {
    const token = crypto.randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + this.expirationMinutes() * 60_000);

    await db("login_sessions").insert({
      user_id: userId,
      login_token_hash: this.hash(token),
      expires_at: expiresAt,
    });

    return { token, expiresAt };
  }

  static async validate(token: string): Promise<LoginSession | null> {
    if (!token) return null;

    const session = await db<LoginSession>("login_sessions")
      .where({ login_token_hash: this.hash(token) })
      .first();

    if (!session) return null;
    if (session.used_at) return null;
    if (new Date() > new Date(session.expires_at)) return null;

    return session;
  }

  static async useById(id: number): Promise<void> {
    await db("login_sessions")
      .where({ id })
      .update({ used_at: new Date(), updated_at: new Date() });
  }

  static async extend(id: number): Promise<Date> {
    const expiresAt = new Date(Date.now() + this.expirationMinutes() * 60_000);
    await db("login_sessions")
      .where({ id })
      .update({ expires_at: expiresAt, updated_at: new Date() });
    return expiresAt;
  }

  static async cleanupExpired(): Promise<void> {
    await db("login_sessions")
      .where("expires_at", "<", new Date())
      .orWhereNotNull("used_at")
      .del();
  }

  private static hash(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }
}
