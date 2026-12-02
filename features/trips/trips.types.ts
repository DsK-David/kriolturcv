/** Mirrors backend/src/modules/trips/trips.types.ts. */
export type TripSummary = {
  id: number;
  title: string;
  /** `YYYY-MM-DD`, or null while the dates are open. */
  startDate: string | null;
  dayCount: number;
  stopCount: number;
  coverImage: string | null;
  updatedAt: string;
};

export type TripStopPlace = {
  id: number;
  name: string;
  island: string;
  category: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
};

export type TripStop = {
  id: number;
  position: number;
  note: string | null;
  place: TripStopPlace;
};

export type TripDay = {
  id: number;
  dayNumber: number;
  stops: TripStop[];
};

export type TripDetail = {
  id: number;
  title: string;
  startDate: string | null;
  days: TripDay[];
};

/** Same limits as the backend (trips.rules.ts); the server is the one that enforces them. */
export const MAX_DAYS_PER_TRIP = 14;
export const DEFAULT_TRIP_DAYS = 3;
export const MAX_TITLE_LENGTH = 120;
