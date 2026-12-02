import type { PlacesRepository } from "./PlacesRepository";
import type { TouristPlace } from "./places.types";

export interface UserInteractionsResult {
  likes: { places: Array<TouristPlace & { liked_at: Date }>; total: number };
  favorites: { places: Array<TouristPlace & { favorited_at: Date }>; total: number };
}

export class GetUserInteractionsUseCase {
  constructor(private readonly repository: PlacesRepository) {}

  async execute(userId: number): Promise<UserInteractionsResult> {
    const [likedPlaces, favoritedPlaces] = await Promise.all([
      this.repository.listLikedPlacesByUser(userId),
      this.repository.listFavoritedPlacesByUser(userId),
    ]);

    return {
      likes: { places: likedPlaces, total: likedPlaces.length },
      favorites: { places: favoritedPlaces, total: favoritedPlaces.length },
    };
  }
}
