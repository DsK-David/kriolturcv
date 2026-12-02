import type { PlacesRepository } from "./PlacesRepository";
import type { TouristPlace } from "./places.types";

export class PlaceNotFoundError extends Error {}

export class GetPlaceByIdUseCase {
  constructor(private readonly repository: PlacesRepository) {}

  async execute(id: number): Promise<TouristPlace> {
    const place = await this.repository.findById(id);
    if (!place) {
      throw new PlaceNotFoundError();
    }
    return place;
  }
}
