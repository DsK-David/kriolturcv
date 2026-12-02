import { useCallback, useEffect, useState } from 'react';

import { createTrip, fetchTrips } from './trips.api';
import type { TripDetail, TripSummary } from './trips.types';

/** The user's itineraries (newest activity first). Only loads when there is a logged-in user. */
export function useTripsViewModel(enabled: boolean) {
  const [trips, setTrips] = useState<TripSummary[] | null>(null);
  const [error, setError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      setTrips((await fetchTrips()).trips);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    if (enabled) load();
  }, [enabled, load]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await load();
    setIsRefreshing(false);
  }, [load]);

  /** Returns the new trip, or null (with the reason's message) if the server refused. */
  const create = useCallback(async (title: string, days: number): Promise<{ trip: TripDetail | null; message?: string }> => {
    try {
      const trip = await createTrip({ title, days });
      await load();
      return { trip };
    } catch (caught) {
      return { trip: null, message: caught instanceof Error ? caught.message : undefined };
    }
  }, [load]);

  return { trips, error, isRefreshing, refresh, create };
}
