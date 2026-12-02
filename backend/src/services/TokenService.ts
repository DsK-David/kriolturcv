import jwt, { SignOptions } from "jsonwebtoken";
import { config } from "../config";
import crypto from "crypto";

export interface TokenPayload {
  userId: number;
  email: string;
}

export class TokenService {
  static generateAccessToken(payload: TokenPayload): string {
    const options: SignOptions = {
      algorithm: "HS256",
      expiresIn: config.jwt.accessExpiration as any,
    };
    // jti: JWTs are otherwise deterministic per (payload, iat) — two tokens
    // issued for the same user within the same second (e.g. register then
    // immediately login) would be byte-identical, colliding with
    // refresh_tokens' unique(token_hash) constraint.
    return jwt.sign({ ...payload, jti: crypto.randomUUID() }, config.jwt.secret, options);
  }

  static generateRefreshToken(payload: TokenPayload): string {
    const options: SignOptions = {
      algorithm: "HS256",
      expiresIn: config.jwt.refreshExpiration as any,
    };
    return jwt.sign({ ...payload, jti: crypto.randomUUID() }, config.jwt.refreshSecret, options);
  }

  static verifyAccessToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, config.jwt.secret, {
        algorithms: ["HS256"],
      }) as TokenPayload;
    } catch (error) {
      throw new Error("Token inválido ou expirado");
    }
  }

  static verifyRefreshToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, config.jwt.refreshSecret, {
        algorithms: ["HS256"],
      }) as TokenPayload;
    } catch (error) {
      throw new Error("Refresh token inválido ou expirado");
    }
  }

  static hashToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }

  static generateOTP(): string {
    return crypto.randomInt(100000, 1000000).toString();
  }
}
