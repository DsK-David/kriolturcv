/** Product limits for itineraries. Enforced by the service; the DB only guards integrity. */
export const MAX_TRIPS_PER_USER = 20;
export const MAX_DAYS_PER_TRIP = 14;
export const MAX_STOPS_PER_DAY = 20;
export const MAX_TITLE_LENGTH = 120;
export const MAX_NOTE_LENGTH = 500;
export const DEFAULT_TRIP_DAYS = 3;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real calendar date written `YYYY-MM-DD` (rejects 2026-02-31). */
export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DATE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Same ids, any order — what a reorder request must send. */
export function isPermutationOf(requested: readonly number[], current: readonly number[]): boolean {
  if (requested.length !== current.length) return false;
  const expected = new Set(current);
  const seen = new Set<number>();
  for (const id of requested) {
    if (!expected.has(id) || seen.has(id)) return false;
    seen.add(id);
  }
  return true;
}
