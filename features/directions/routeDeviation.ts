import type { Coordinate } from './directions.types';

// Flat-earth approximation, fine at the scale of "did you wander off this
// route" (tens of meters) — this doesn't need survey-grade precision like a
// real distance calculation would.
function toLocalMeters(point: Coordinate, referenceLat: number): { x: number; y: number } {
  const metersPerDegreeLat = 111_320;
  const metersPerDegreeLon = 111_320 * Math.cos((referenceLat * Math.PI) / 180);
  return { x: point.longitude * metersPerDegreeLon, y: point.latitude * metersPerDegreeLat };
}

function distanceToSegmentMeters(point: Coordinate, segmentStart: Coordinate, segmentEnd: Coordinate): number {
  const p = toLocalMeters(point, point.latitude);
  const a = toLocalMeters(segmentStart, point.latitude);
  const b = toLocalMeters(segmentEnd, point.latitude);

  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSquared = dx * dx + dy * dy;

  const t = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared));

  const closestX = a.x + t * dx;
  const closestY = a.y + t * dy;
  return Math.hypot(p.x - closestX, p.y - closestY);
}

/**
 * How far `point` is from the nearest segment of the route — cheap enough
 * (plain arithmetic over a few hundred points at most) to run on every GPS
 * update without a performance concern. Used to offer "Recalcular rota"
 * instead of silently, automatically re-fetching on every tick.
 */
export function distanceFromRouteMeters(point: Coordinate, coordinates: Coordinate[]): number {
  if (coordinates.length < 2) return Infinity;

  let min = Infinity;
  for (let i = 0; i < coordinates.length - 1; i++) {
    const distance = distanceToSegmentMeters(point, coordinates[i], coordinates[i + 1]);
    if (distance < min) min = distance;
  }
  return min;
}
