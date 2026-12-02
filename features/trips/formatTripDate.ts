/** Date of a trip's day (1-based), from the trip's `YYYY-MM-DD` start; null while the trip has no dates. */
export function tripDayDate(startDate: string | null, dayNumber: number): Date | null {
  if (!startDate) return null;
  const [year, month, day] = startDate.split('-').map(Number);
  // Local noon: immune to DST/timezone shifts that would flip the day at midnight.
  return new Date(year, month - 1, day + dayNumber - 1, 12);
}

export function formatTripDate(date: Date, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(date);
  } catch {
    return date.toDateString();
  }
}
