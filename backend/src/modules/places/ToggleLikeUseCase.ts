import type { PlacesRepository } from "./PlacesRepository";

export class PlaceNotFoundError extends Error {}

export interface ToggleLikeResult {
  liked: boolean;
  likes: number;
}

export class ToggleLikeUseCase {
  constructor(private readonly repository: PlacesRepository) {}

  async execute(input: { userId: number; placeId: number }): Promise<ToggleLikeResult> {
    const exists = await this.repository.placeExists(input.placeId);
    if (!exists) {
      throw new PlaceNotFoundError();
    }

    const alreadyLiked = await this.repository.hasLike(input.userId, input.placeId);

    if (alreadyLiked) {
      const likes = await this.repository.unlike(input.userId, input.placeId);
      return { liked: false, likes };
    }

    const likes = await this.repository.like(input.userId, input.placeId);
    return { liked: true, likes };
  }
}
