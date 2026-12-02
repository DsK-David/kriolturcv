import type { PlacesRepository } from "./PlacesRepository";

export class CheckUserLikeUseCase {
  constructor(private readonly repository: PlacesRepository) {}

  async execute(input: { userId: number | undefined; placeId: number }): Promise<{ liked: boolean }> {
    if (!input.userId) {
      return { liked: false };
    }
    return { liked: await this.repository.hasLike(input.userId, input.placeId) };
  }
}
