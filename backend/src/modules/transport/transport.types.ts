export interface Coordinate {
  latitude: number;
  longitude: number;
}

export type RideUnavailableReason = "OUTSIDE_AREA" | "INTER_ISLAND" | "UNAVAILABLE";

/**
 * What the app needs to offer "request a ride": the price of the trip and
 * whether a driver is around. No driver data, no distance (Nha Terra's
 * distance is straight-line × a road factor and would disagree with the
 * route drawn on our map — the price is the only number we show).
 */
export type RideQuote =
  | {
      available: true;
      price: number;
      /** ISO 4217, e.g. CVE. */
      currency: string;
      nightSurcharge: boolean;
      /** Drivers online and free near the pickup. 0 is a valid answer. */
      driversNearby: number;
      /** Minutes until the nearest driver reaches the pickup; null when none. */
      pickupEtaMinutes: number | null;
      generatedAt: string;
      /** After this, the app should ask again before handing off. */
      expiresAt: string;
    }
  | { available: false; reason: RideUnavailableReason };

/** Port: where quotes come from. Nha Terra today; swappable without touching the use case. */
export interface RideQuoteProvider {
  getQuote(origin: Coordinate, destination: Coordinate): Promise<RideQuote>;
}
