import type { Coordinate, RouteStep } from './directions.types';

// Same flat-earth approximation as routeDeviation.ts — fine at route scale,
// and each step re-anchors the reference latitude, so error doesn't build up
// walking a long polyline.
function toLocalMeters(point: Coordinate, referenceLat: number): { x: number; y: number } {
  const metersPerDegreeLat = 111_320;
  const metersPerDegreeLon = 111_320 * Math.cos((referenceLat * Math.PI) / 180);
  return { x: point.longitude * metersPerDegreeLon, y: point.latitude * metersPerDegreeLat };
}

function segmentLengthMeters(a: Coordinate, b: Coordinate): number {
  const start = toLocalMeters(a, a.latitude);
  const end = toLocalMeters(b, a.latitude);
  return Math.hypot(end.x - start.x, end.y - start.y);
}

/** Straight-line distance between two points — used for arrival detection (MapScreen). */
export function coordinateDistanceMeters(a: Coordinate, b: Coordinate): number {
  return segmentLengthMeters(a, b);
}

/** Fraction (0-1) along segment a→b closest to `point`, clamped to the segment. */
function projectFraction(point: Coordinate, a: Coordinate, b: Coordinate): number {
  const p = toLocalMeters(point, a.latitude);
  const start = toLocalMeters(a, a.latitude);
  const end = toLocalMeters(b, a.latitude);

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  if (lengthSquared === 0) return 0;

  return Math.max(0, Math.min(1, ((p.x - start.x) * dx + (p.y - start.y) * dy) / lengthSquared));
}

export type RouteProgress = {
  currentStepIndex: number;
  distanceRemainingInStepMeters: number;
};

/**
 * Where the user actually is along the route right now, expressed as "which
 * step" + "how much of it is left" — not the closest point in isolation
 * (routeDeviation.ts answers that), but progress along the whole polyline,
 * bucketed against each step's own length (OSRM/ORS give us step distances,
 * not per-step coordinates, so this is how we derive "current step" from
 * what the providers actually return).
 */
export function computeRouteProgress(
  location: Coordinate,
  coordinates: Coordinate[],
  steps: RouteStep[]
): RouteProgress | null {
  if (coordinates.length < 2 || steps.length === 0) return null;

  let cumulative = 0;
  let bestDistance = Infinity;
  let bestAlong = 0;

  for (let i = 0; i < coordinates.length - 1; i++) {
    const a = coordinates[i];
    const b = coordinates[i + 1];
    const length = segmentLengthMeters(a, b);
    const t = projectFraction(location, a, b);
    const projected: Coordinate = {
      latitude: a.latitude + t * (b.latitude - a.latitude),
      longitude: a.longitude + t * (b.longitude - a.longitude),
    };
    const distance = segmentLengthMeters(location, projected);

    if (distance < bestDistance) {
      bestDistance = distance;
      bestAlong = cumulative + t * length;
    }
    cumulative += length;
  }

  let stepStart = 0;
  for (let i = 0; i < steps.length; i++) {
    const stepEnd = stepStart + steps[i].distanceMeters;
    if (bestAlong < stepEnd || i === steps.length - 1) {
      return { currentStepIndex: i, distanceRemainingInStepMeters: Math.max(0, stepEnd - bestAlong) };
    }
    stepStart = stepEnd;
  }

  return null;
}
