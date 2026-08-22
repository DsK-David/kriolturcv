import { apiRequest } from '../api/client';
import type { OnboardingSelections } from '../types/onboarding';

export type FeedPlace = {
  id: number;
  name: string;
  island: string;
  category: string;
  description: string;
  image_url: string;
  rating: number;
  entry_price: string | null;
};

// MySQL DECIMAL columns come back over the wire as strings (mysql2/knex
// don't coerce them), so `rating` is a string in the raw response.
type RawFeedPlace = Omit<FeedPlace, 'rating'> & { rating: string | number };
type RawFeedResponse = { places: RawFeedPlace[]; personalized: boolean };

type FeedResponse = { places: FeedPlace[]; personalized: boolean };

export async function buildFeed(selections: OnboardingSelections): Promise<FeedResponse> {
  const params = new URLSearchParams();

  if (selections.islands?.mode === 'specific' && selections.islands.islandIds.length > 0) {
    params.set('islands', selections.islands.islandIds.join(','));
  } else if (selections.islands?.mode === 'explore') {
    params.set('islands', 'explore');
  }

  if (selections.interests.length > 0) {
    params.set('interests', selections.interests.join(','));
  }

  const query = params.toString();
  const result = await apiRequest<RawFeedResponse>(`/feed${query ? `?${query}` : ''}`);

  return {
    ...result,
    places: result.places.map((place) => ({ ...place, rating: Number(place.rating) })),
  };
}
