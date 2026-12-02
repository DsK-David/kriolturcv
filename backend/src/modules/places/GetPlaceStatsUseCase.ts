import type { PlacesRepository } from "./PlacesRepository";

export class PlaceNotFoundError extends Error {}

export interface PlaceStatsResult {
  placeId: number;
  placeName: string;
  stats: { likes: number; favorites: number; shares: number; rating: number };
  userInteractions: { hasLiked: boolean; hasFavorited: boolean };
}

export class GetPlaceStatsUseCase {
  constructor(private readonly repository: PlacesRepository) {}

  async execute(input: { placeId: number; userId: number | undefined }): Promise<PlaceStatsResult> {
    const place = await this.repository.findById(input.placeId);
    if (!place) {
      throw new PlaceNotFoundError();
    }

    const favoritesCount = await this.repository.countFavorites(input.placeId);

    let hasLiked = false;
    let hasFavorited = false;
    if (input.userId) {
      [hasLiked, hasFavorited] = await Promise.all([
        this.repository.hasLike(input.userId, input.placeId),
        this.repository.hasFavorite(input.userId, input.placeId),
      ]);
    }

    return {
      placeId: place.id,
      placeName: place.name,
      stats: {
        likes: place.likes || 0,
        favorites: favoritesCount,
        shares: (place.share_count as number) || 0,
        rating: place.rating || 0,
      },
      userInteractions: { hasLiked, hasFavorited },
    };
  }
}
