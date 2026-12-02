import type { Knex } from "knex";
import { db } from "../../database/connection";
import type { PlanId, SubscriptionRow } from "./subscription.types";

export interface SubscriptionRepository {
  findActiveByUserId(userId: number): Promise<SubscriptionRow | undefined>;
  countFavorites(userId: number): Promise<number>;
  countGuideContacts(userId: number): Promise<number>;
  getTodayRoutesUsed(userId: number): Promise<number>;
  incrementTodayRouteUsage(userId: number): Promise<void>;
  hasContactedGuide(userId: number, guideId: number): Promise<boolean>;
  recordGuideContact(userId: number, guideId: number): Promise<void>;
  changePlan(trx: Knex.Transaction, userId: number, plan: PlanId): Promise<void>;
  runInTransaction<T>(fn: (trx: Knex.Transaction) => Promise<T>): Promise<T>;
}

function todayDateString(): string {
  return new Date().toISOString().split("T")[0];
}

export class KnexSubscriptionRepository implements SubscriptionRepository {
  async findActiveByUserId(userId: number): Promise<SubscriptionRow | undefined> {
    return db("subscriptions")
      .where({ user_id: userId, status: "active" })
      .where(function () {
        this.whereNull("expires_at").orWhere("expires_at", ">", new Date());
      })
      .orderBy("created_at", "desc")
      .first();
  }

  async countFavorites(userId: number): Promise<number> {
    const row = await db("favorites").where({ user_id: userId }).count("* as total").first();
    return Number(row?.total ?? 0);
  }

  async countGuideContacts(userId: number): Promise<number> {
    const row = await db("chat_contacts").where({ user_id: userId }).count("* as total").first();
    return Number(row?.total ?? 0);
  }

  async getTodayRoutesUsed(userId: number): Promise<number> {
    const usage = await db("daily_usage").where({ user_id: userId, usage_date: todayDateString() }).first();
    return usage?.routes_used || 0;
  }

  async incrementTodayRouteUsage(userId: number): Promise<void> {
    await db("daily_usage")
      .insert({ user_id: userId, usage_date: todayDateString(), routes_used: 1 })
      .onConflict(["user_id", "usage_date"])
      .merge({ routes_used: db.raw("routes_used + 1") });
  }

  async hasContactedGuide(userId: number, guideId: number): Promise<boolean> {
    const existing = await db("chat_contacts").where({ user_id: userId, guide_id: guideId }).first();
    return Boolean(existing);
  }

  async recordGuideContact(userId: number, guideId: number): Promise<void> {
    await db("chat_contacts").insert({ user_id: userId, guide_id: guideId, first_contact_at: new Date() });
  }

  async changePlan(trx: Knex.Transaction, userId: number, plan: PlanId): Promise<void> {
    await trx("subscriptions").where({ user_id: userId, status: "active" }).update({ status: "cancelled", updated_at: new Date() });

    if (plan !== "free") {
      const now = new Date();
      const expiresAt = new Date();
      expiresAt.setMonth(expiresAt.getMonth() + 1); // Mock: 1 mês

      await trx("subscriptions").insert({
        user_id: userId,
        plan,
        status: "active",
        starts_at: now,
        expires_at: expiresAt,
        created_at: now,
        updated_at: now,
      });
    }
  }

  async runInTransaction<T>(fn: (trx: Knex.Transaction) => Promise<T>): Promise<T> {
    return db.transaction(fn);
  }
}
