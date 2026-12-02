export type PlanId = "free" | "premium" | "guide_pro";

export interface SubscriptionRow {
  plan: PlanId;
  status: string;
  expires_at: Date | null;
}
