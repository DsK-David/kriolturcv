import type { ReviewsRepository } from "./ReviewsRepository";
import type { ReviewWithAuthor } from "./reviews.types";

const MAX_PAGE_LIMIT = 50;
const DEFAULT_LIMIT = 20;

export interface ListPlaceReviewsResult {
  reviews: ReviewWithAuthor[];
  pagination: { total: number; limit: number; offset: number };
}

export class ListPlaceReviewsUseCase {
  constructor(private readonly repository: ReviewsRepository) {}

  async execute(input: { placeId: number; limit?: number; offset?: number }): Promise<ListPlaceReviewsResult> {
    const limit = Math.min(Number(input.limit) || DEFAULT_LIMIT, MAX_PAGE_LIMIT);
    const offset = Math.max(Number(input.offset) || 0, 0);

    const [reviews, total] = await Promise.all([
      this.repository.listByPlace(input.placeId, limit, offset),
      this.repository.countByPlace(input.placeId),
    ]);

    return { reviews, pagination: { total, limit, offset } };
  }
}
