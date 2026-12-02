import { CacheService } from "../../services/CacheService";
import type { DirectionsRepository } from "./DirectionsRepository";
import type { Coordinate, RouteResult, TransportProfile } from "./directions.types";

const CACHE_TTL_MS = 10 * 60 * 1000;

// ~11m precision — tight enough that "the same place" still hits the cache
// even with normal GPS jitter, loose enough not to fragment the cache per
// near-identical request.
function roundCoordinate(value: number): string {
  return value.toFixed(4);
}

export class GetRouteUseCase {
  constructor(private readonly repository: DirectionsRepository) {}

  async execute(input: { profile: TransportProfile; origin: Coordinate; destination: Coordinate }): Promise<RouteResult> {
    const cacheKey = this.buildCacheKey(input.profile, input.origin, input.destination);

    const cached = CacheService.get<RouteResult>(cacheKey);
    if (cached) {
      return cached;
    }

    const result = await this.repository.getRoute(input.profile, input.origin, input.destination);

    // A straight-line stand-in never gets cached: if a real provider comes
    // back up moments later, the next request should get the real route
    // instead of being stuck with the approximation for the full TTL.
    if (!result.approximate) {
      CacheService.set(cacheKey, result, CACHE_TTL_MS);
    }

    return result;
  }

  private buildCacheKey(profile: TransportProfile, origin: Coordinate, destination: Coordinate): string {
    const o = `${roundCoordinate(origin.latitude)},${roundCoordinate(origin.longitude)}`;
    const d = `${roundCoordinate(destination.latitude)},${roundCoordinate(destination.longitude)}`;
    return `directions:${profile}:${o}-${d}`;
  }
}
