import { CacheService } from "../../services/CacheService";
import type { Coordinate, RideQuote, RideQuoteProvider } from "./transport.types";

const CACHE_TTL_MS = 60 * 1000;

// 3 decimals ≈ 110 m: enough for the price to be right, coarse enough that we
// never ship a user's exact position to a third party for a quote — and it
// makes nearby requests share one cache entry.
function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

/**
 * Never throws: Nha Terra being down is a *result* ("UNAVAILABLE"), because the
 * ride option is a bonus on top of the route, not something that may break it.
 * Unavailable-because-down is not cached, so recovery is picked up immediately.
 */
export class GetRideQuoteUseCase {
  /** `provider` is null when the integration is off or not configured. */
  constructor(private readonly provider: RideQuoteProvider | null) {}

  async execute(input: { origin: Coordinate; destination: Coordinate }): Promise<RideQuote> {
    if (!this.provider) {
      return { available: false, reason: "UNAVAILABLE" };
    }

    const origin = { latitude: round(input.origin.latitude), longitude: round(input.origin.longitude) };
    const destination = { latitude: round(input.destination.latitude), longitude: round(input.destination.longitude) };
    const cacheKey = `transport:quote:${origin.latitude},${origin.longitude}-${destination.latitude},${destination.longitude}`;

    const cached = CacheService.get<RideQuote>(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const quote = await this.provider.getQuote(origin, destination);
      CacheService.set(cacheKey, quote, CACHE_TTL_MS);
      return quote;
    } catch (error) {
      console.warn("[transport] cotação indisponível:", error instanceof Error ? error.message : error);
      return { available: false, reason: "UNAVAILABLE" };
    }
  }
}
