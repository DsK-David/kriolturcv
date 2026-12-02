import { apiRequest } from '../../api/client';
import type { Review } from './reviews.types';

type RawReview = Omit<Review, 'rating'> & { rating: string | number };

export async function fetchReviews(placeId: number): Promise<Review[]> {
  const result = await apiRequest<{ reviews: RawReview[] }>(`/places/${placeId}/reviews`, { auth: false });
  return result.reviews.map((review) => ({ ...review, rating: Number(review.rating) }));
}

export function submitReview(placeId: number, input: { rating: number; comment: string }) {
  return apiRequest<{ message: string }>(`/places/${placeId}/reviews`, { method: 'POST', body: input });
}

export function deleteReview(placeId: number) {
  return apiRequest<{ message: string }>(`/places/${placeId}/reviews`, { method: 'DELETE' });
}
