import type { SubscriptionRepository } from "./SubscriptionRepository";

export class TrackRouteUsageUseCase {
  constructor(private readonly repository: SubscriptionRepository) {}

  async execute(userId: number): Promise<void> {
    await this.repository.incrementTodayRouteUsage(userId);
  }
}
