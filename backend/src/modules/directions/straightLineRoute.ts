import type { Coordinate, RouteResult, TransportProfile } from "./directions.types";

const EARTH_RADIUS_METERS = 6_371_000;

// Rough average speeds used only to give the straight-line fallback *some*
// duration estimate — never shown as more precise than it is (the UI labels
// this route as approximate, see MapScreen).
const AVERAGE_SPEED_MPS: Record<TransportProfile, number> = {
  foot: 1.4, // ~5 km/h
  bike: 4.2, // ~15 km/h
  car: 13.9, // ~50 km/h
};

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/** Great-circle distance — the Haversine formula, no external dependency needed. */
function haversineDistanceMeters(a: Coordinate, b: Coordinate): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
}

/**
 * Last-resort route when every real routing provider failed — a straight
 * line between the two points, marked `approximate: true` so the caller
 * never has to render a blank screen or an error. See GetRouteUseCase.
 */
export function buildStraightLineRoute(
  profile: TransportProfile,
  origin: Coordinate,
  destination: Coordinate
): RouteResult {
  const distanceMeters = haversineDistanceMeters(origin, destination);

  return {
    coordinates: [origin, destination],
    distanceMeters,
    durationSeconds: distanceMeters / AVERAGE_SPEED_MPS[profile],
    approximate: true,
  };
}
