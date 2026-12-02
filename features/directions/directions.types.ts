export type TransportProfile = 'foot' | 'car' | 'bike';

export type Coordinate = {
  latitude: number;
  longitude: number;
};

export type ManeuverKind =
  | 'depart'
  | 'arrive'
  | 'turn-left'
  | 'turn-right'
  | 'turn-slight-left'
  | 'turn-slight-right'
  | 'turn-sharp-left'
  | 'turn-sharp-right'
  | 'continue'
  | 'uturn'
  | 'roundabout-left'
  | 'roundabout-right';

export type RouteStep = {
  maneuver: ManeuverKind;
  streetName: string;
  distanceMeters: number;
  durationSeconds: number;
};

export type Route = {
  coordinates: Coordinate[];
  distanceMeters: number;
  durationSeconds: number;
  /** True when no routing provider answered and this is a straight-line stand-in. */
  approximate: boolean;
  /** Turn-by-turn — undefined when the provider didn't supply steps (e.g. the straight-line fallback). */
  steps?: RouteStep[];
};
