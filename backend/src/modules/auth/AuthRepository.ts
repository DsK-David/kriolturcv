import type { Knex } from "knex";
import { db } from "../../database/connection";
import type { RefreshTokenRow, User } from "./auth.types";

export interface NewUserData {
  email: string;
  password_hash: string;
  name: string;
  country: string | null;
  phone: string | null;
  phone_country_code: string | null;
  expo_push_token: string | null;
  avatar_url?: string | null;
  email_verified_at?: Date;
}

/** Port the use cases depend on — never `db()` directly. See ReviewsRepository for the same rationale. */
export interface AuthRepository {
  findByEmail(email: string): Promise<User | undefined>;
  findById(id: number): Promise<User | undefined>;
  findByPhone(phone: string, countryCode: string): Promise<User | undefined>;

  createUser(trx: Knex.Transaction, data: NewUserData): Promise<number>;
  createUserProfile(trx: Knex.Transaction, userId: number): Promise<void>;
  createUserPreferences(trx: Knex.Transaction, userId: number): Promise<void>;
  createFreeSubscription(trx: Knex.Transaction, userId: number): Promise<void>;

  updatePassword(userId: number, passwordHash: string): Promise<void>;
  updatePushToken(userId: number, token: string): Promise<void>;
  deleteUser(userId: number): Promise<number>;

  logLoginAttempt(data: { userId?: number; email: string; ipAddress: string; successful: boolean }): Promise<void>;

  saveRefreshToken(trx: Knex.Transaction | Knex, data: { userId: number; tokenHash: string; expiresAt: Date }): Promise<void>;
  findRefreshTokenByHash(tokenHash: string): Promise<RefreshTokenRow | undefined>;
  markRefreshTokenUsed(id: number): Promise<void>;
  revokeAllRefreshTokensForUser(userId: number): Promise<void>;
  revokeRefreshTokenByHash(tokenHash: string): Promise<void>;

  runInTransaction<T>(fn: (trx: Knex.Transaction) => Promise<T>): Promise<T>;
}

export class KnexAuthRepository implements AuthRepository {
  async findByEmail(email: string): Promise<User | undefined> {
    return db<User>("users").where({ email }).first();
  }

  async findById(id: number): Promise<User | undefined> {
    return db<User>("users").where({ id }).first();
  }

  async findByPhone(phone: string, countryCode: string): Promise<User | undefined> {
    return db<User>("users").where({ phone, phone_country_code: countryCode }).first();
  }

  async createUser(trx: Knex.Transaction, data: NewUserData): Promise<number> {
    const [userId] = await trx("users").insert(data);
    return userId;
  }

  async createUserProfile(trx: Knex.Transaction, userId: number): Promise<void> {
    await trx("user_profiles").insert({
      user_id: userId,
      member_since: new Date().toLocaleDateString("pt-BR", { month: "long", year: "numeric" }),
    });
  }

  async createUserPreferences(trx: Knex.Transaction, userId: number): Promise<void> {
    await trx("user_preferences").insert({
      user_id: userId,
      push_notifications: true,
      location_services: true,
      app_language: "pt-BR",
    });
  }

  async createFreeSubscription(trx: Knex.Transaction, userId: number): Promise<void> {
    await trx("subscriptions").insert({
      user_id: userId,
      plan: "free",
      status: "active",
      starts_at: new Date(),
      expires_at: null,
      price_cve: 0,
    });
  }

  async updatePassword(userId: number, passwordHash: string): Promise<void> {
    await db("users").where({ id: userId }).update({ password_hash: passwordHash, updated_at: new Date() });
  }

  async updatePushToken(userId: number, token: string): Promise<void> {
    await db("users").where({ id: userId }).update({ expo_push_token: token });
  }

  async deleteUser(userId: number): Promise<number> {
    return db("users").where({ id: userId }).del();
  }

  async logLoginAttempt(data: { userId?: number; email: string; ipAddress: string; successful: boolean }): Promise<void> {
    await db("login_attempts").insert({
      user_id: data.userId,
      email: data.email,
      ip_address: data.ipAddress,
      successful: data.successful,
    });
  }

  async saveRefreshToken(
    trx: Knex.Transaction | Knex,
    data: { userId: number; tokenHash: string; expiresAt: Date }
  ): Promise<void> {
    await trx("refresh_tokens").insert({
      token_hash: data.tokenHash,
      user_id: data.userId,
      expires_at: data.expiresAt,
    });
  }

  async findRefreshTokenByHash(tokenHash: string): Promise<RefreshTokenRow | undefined> {
    return db<RefreshTokenRow>("refresh_tokens").where({ token_hash: tokenHash }).first();
  }

  async markRefreshTokenUsed(id: number): Promise<void> {
    await db("refresh_tokens").where({ id }).update({ used_at: new Date(), revoked: true });
  }

  async revokeAllRefreshTokensForUser(userId: number): Promise<void> {
    await db("refresh_tokens").where({ user_id: userId }).update({ revoked: true });
  }

  async revokeRefreshTokenByHash(tokenHash: string): Promise<void> {
    await db("refresh_tokens").where({ token_hash: tokenHash }).update({ revoked: true });
  }

  async runInTransaction<T>(fn: (trx: Knex.Transaction) => Promise<T>): Promise<T> {
    return db.transaction(fn);
  }
}
