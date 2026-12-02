import type { ReviewsRepository } from "./ReviewsRepository";
import type { SubmitReviewInput } from "./reviews.types";

export class PlaceNotFoundError extends Error {}

/** Result tells the controller which HTTP status to use — 201 for a new review, 200 for an edit. */
export interface CreateOrUpdateReviewResult {
  created: boolean;
}

/**
 * A second submission from the same user for the same place edits their
 * existing review in place rather than creating a duplicate — the
 * `unique(user_id, place_id)` constraint on `reviews` backs this up, but the
 * use case decides insert-vs-update up front so it can also gate the
 * `reviews_count` counter (only a genuinely new review should bump it).
 */
export class CreateOrUpdateReviewUseCase {
  constructor(private readonly repository: ReviewsRepository) {}

  async execute(input: SubmitReviewInput): Promise<CreateOrUpdateReviewResult> {
    const placeExists = await this.repository.placeExists(input.placeId);
    if (!placeExists) {
      throw new PlaceNotFoundError();
    }

    const existing = await this.repository.findByUserAndPlace(input.userId, input.placeId);

    await this.repository.runInTransaction(async (trx) => {
      if (existing) {
        await this.repository.update(trx, existing.id, { rating: input.rating, comment: input.comment });
      } else {
        await this.repository.insert(trx, input);
        await this.repository.adjustUserReviewsCount(trx, input.userId, 1);
      }

      await this.repository.recomputePlaceRating(trx, input.placeId);
    });

    return { created: !existing };
  }
}
