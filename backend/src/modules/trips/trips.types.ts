export interface TripSummary {
  id: number;
  title: string;
  /** `YYYY-MM-DD`, or null when the dates are still open. */
  startDate: string | null;
  dayCount: number;
  stopCount: number;
  /** Photo of the first place of the trip, for the list card. */
  coverImage: string | null;
  updatedAt: string;
}

export interface TripStopPlace {
  id: number;
  name: string;
  island: string;
  category: string;
  latitude: number;
  longitude: number;
  imageUrl: string;
}

export interface TripStop {
  id: number;
  position: number;
  note: string | null;
  place: TripStopPlace;
}

export interface TripDay {
  id: number;
  dayNumber: number;
  stops: TripStop[];
}

export interface TripDetail {
  id: number;
  title: string;
  startDate: string | null;
  days: TripDay[];
}

/** Row of `trips` as the use cases need it (ownership checks, patches). */
export interface TripRow {
  id: number;
  userId: number;
}

export interface StopRow {
  id: number;
  dayId: number;
  position: number;
}

export interface CreateTripInput {
  userId: number;
  title: string;
  startDate: string | null;
  days: number;
}

export interface TripPatch {
  title?: string;
  /** `null` clears the date. */
  startDate?: string | null;
}
