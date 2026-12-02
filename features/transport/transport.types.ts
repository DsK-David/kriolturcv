import type { Coordinate } from '../directions/directions.types';

export type RideUnavailableReason = 'OUTSIDE_AREA' | 'INTER_ISLAND' | 'UNAVAILABLE';

/** Mirrors backend/src/modules/transport/transport.types.ts. */
export type RideQuote =
  | {
      available: true;
      price: number;
      currency: string;
      nightSurcharge: boolean;
      driversNearby: number;
      pickupEtaMinutes: number | null;
      generatedAt: string;
      expiresAt: string;
    }
  | { available: false; reason: RideUnavailableReason };

export type AvailableRideQuote = Extract<RideQuote, { available: true }>;

export type { Coordinate };
