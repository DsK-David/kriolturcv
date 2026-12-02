import type { ReviewsRepository } from "./ReviewsRepository";

export class ReviewNotFoundError extends Error {}

export class DeleteReviewUseCase {
  constructor(private readonly repository: ReviewsRepository) {}

  async execute(input: { placeId: number; userId: number }): Promise<void> {
    const existing = await this.repository.findByUserAndPlace(input.userId, input.placeId);
    if (!existing) {
      throw new ReviewNotFoundError();
    }

    await this.repository.runInTransaction(async (trx) => {
      await this.repository.delete(trx, existing.id);
      await this.repository.adjustUserReviewsCount(trx, input.userId, -1);
      await this.repository.recomputePlaceRating(trx, input.placeId);
    });
  }
}
