import { db } from "../../database/connection";
import type { UpdateProfileInput, UserAccountFields, UserProfileStats } from "./profile.types";

export interface ProfileRepository {
  findAccountById(userId: number): Promise<UserAccountFields | undefined>;
  findStatsByUserId(userId: number): Promise<UserProfileStats | undefined>;
  updateAccount(userId: number, input: UpdateProfileInput): Promise<void>;
}

export class KnexProfileRepository implements ProfileRepository {
  async findAccountById(userId: number): Promise<UserAccountFields | undefined> {
    return db("users")
      .where({ id: userId })
      .select("id", "email", "phone", "name", "avatar_url", "email_verified_at", "phone_verified_at", "created_at")
      .first();
  }

  async findStatsByUserId(userId: number): Promise<UserProfileStats | undefined> {
    return db<UserProfileStats>("user_profiles").where({ user_id: userId }).first();
  }

  async updateAccount(userId: number, input: UpdateProfileInput): Promise<void> {
    const updateData: Record<string, string> = {};
    if (input.name) updateData.name = input.name;
    if (input.phone) updateData.phone = input.phone;
    if (input.avatarUrl) updateData.avatar_url = input.avatarUrl;

    await db("users").where({ id: userId }).update(updateData);
  }
}
