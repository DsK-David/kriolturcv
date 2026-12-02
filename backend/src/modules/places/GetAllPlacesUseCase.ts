import type { PlacesRepository } from "./PlacesRepository";
import type { PlaceFilters, TouristPlace } from "./places.types";

const MAX_PAGE_LIMIT = 100;
const DEFAULT_LIMIT = 50;

// Coordenadas de Cabo Verde: lat 14.8°-17.2°N, lon 22.6°-25.4°W
const CAPE_VERDE_BOUNDS = { minLat: 14.8, maxLat: 17.2, minLon: -25.4, maxLon: -22.6 };

function isWithinCapeVerde(latitude: number, longitude: number): boolean {
  return (
    latitude >= CAPE_VERDE_BOUNDS.minLat &&
    latitude <= CAPE_VERDE_BOUNDS.maxLat &&
    longitude >= CAPE_VERDE_BOUNDS.minLon &&
    longitude <= CAPE_VERDE_BOUNDS.maxLon
  );
}

export interface GetAllPlacesResult {
  places: TouristPlace[];
  pagination: { total: number; limit: number; offset: number };
}

export class GetAllPlacesUseCase {
  constructor(private readonly repository: PlacesRepository) {}

  async execute(input: PlaceFilters & { limit?: number; offset?: number }): Promise<GetAllPlacesResult> {
    const limit = Math.min(Number(input.limit) || DEFAULT_LIMIT, MAX_PAGE_LIMIT);
    const offset = Math.max(Number(input.offset) || 0, 0);
    const filters: PlaceFilters = { island: input.island, category: input.category, search: input.search };

    const [places, total] = await Promise.all([
      this.repository.findAll({ ...filters, limit, offset }),
      this.repository.countAll(filters),
    ]);

    for (const place of places) {
      if (!isWithinCapeVerde(place.latitude, place.longitude)) {
        console.warn(`⚠️  Lugar "${place.name}" possui coordenadas fora de Cabo Verde: ${place.latitude}, ${place.longitude}`);
      }
    }

    return { places, pagination: { total, limit, offset } };
  }
}
