import type { SubscriptionRepository } from "./SubscriptionRepository";
import type { PlanId } from "./subscription.types";

export class InvalidPlanError extends Error {}

const VALID_PLANS: PlanId[] = ["free", "premium", "guide_pro"];

/**
 * Updates the user's plan (mock — no real payment yet). Cancels the active
 * subscription and creates the new one as one transaction, so the user is
 * never left without any active subscription if the insert fails partway.
 */
export class UpdatePlanUseCase {
  constructor(private readonly repository: SubscriptionRepository) {}

  async execute(input: { userId: number; plan: string }) {
    if (!VALID_PLANS.includes(input.plan as PlanId)) {
      throw new InvalidPlanError();
    }
    const plan = input.plan as PlanId;

    await this.repository.runInTransaction((trx) => this.repository.changePlan(trx, input.userId, plan));

    return { plan, isPremium: plan !== "free" };
  }
}
