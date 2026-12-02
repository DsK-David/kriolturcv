import type { SubscriptionRepository } from "./SubscriptionRepository";

export class TrackGuideContactUseCase {
  constructor(private readonly repository: SubscriptionRepository) {}

  async execute(input: { userId: number; guideId: number }): Promise<void> {
    const alreadyContacted = await this.repository.hasContactedGuide(input.userId, input.guideId);
    if (!alreadyContacted) {
      await this.repository.recordGuideContact(input.userId, input.guideId);
    }
  }
}
