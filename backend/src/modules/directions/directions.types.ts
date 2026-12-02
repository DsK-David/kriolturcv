export type TransportProfile = "foot" | "car" | "bike";

export interface Coordinate {
  latitude: number;
  longitude: number;
}

/**
 * Normalized across providers (OSRM/ORS each use their own maneuver
 * vocabulary — see osrmManeuver.ts) so the frontend never needs to know
 * which one answered. No instruction *text* here on purpose: this app is
 * multi-language (pt-PT/en/fr) and already has an i18n layer on the
 * frontend — baking one language's sentence into the API response the way
 * krioltur's routingService does would defeat that.
 */
export type ManeuverKind =
  | "depart"
  | "arrive"
  | "turn-left"
  | "turn-right"
  | "turn-slight-left"
  | "turn-slight-right"
  | "turn-sharp-left"
  | "turn-sharp-right"
  | "continue"
  | "uturn"
  | "roundabout-left"
  | "roundabout-right";

export interface RouteStep {
  maneuver: ManeuverKind;
  streetName: string;
  distanceMeters: number;
  durationSeconds: number;
}

export interface RouteResult {
  coordinates: Coordinate[];
  distanceMeters: number;
  durationSeconds: number;
  /** True when no routing provider answered and this is a straight-line (great-circle) stand-in. */
  approximate: boolean;
  /** Turn-by-turn steps — undefined when the provider didn't supply them (e.g. the straight-line fallback, or a provider we haven't wired step-parsing for yet). */
  steps?: RouteStep[];
}
