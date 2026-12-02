import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '../../api/client';
import * as api from './trips.api';
import type { TripDetail } from './trips.types';

export type MutationResult = { ok: true } | { ok: false; status?: number; message?: string };

/**
 * One itinerary + every edit on it. The server is the source of truth: each
 * mutation returns the updated trip and replaces local state with it (no
 * optimistic bookkeeping to get out of sync), and failures come back as a
 * result the screen turns into a message.
 */
export function useTripViewModel(tripId: number) {
  const [trip, setTrip] = useState<TripDetail | null>(null);
  const [error, setError] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .fetchTrip(tripId)
      .then((result) => !cancelled && setTrip(result))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [tripId]);

  const run = useCallback(async (action: () => Promise<TripDetail>): Promise<MutationResult> => {
    setIsBusy(true);
    try {
      setTrip(await action());
      return { ok: true };
    } catch (caught) {
      return caught instanceof ApiError
        ? { ok: false, status: caught.status, message: caught.message }
        : { ok: false };
    } finally {
      setIsBusy(false);
    }
  }, []);

  const rename = useCallback((title: string) => run(() => api.renameTrip(tripId, title)), [run, tripId]);
  const addDay = useCallback(() => run(() => api.addDay(tripId)), [run, tripId]);
  const removeDay = useCallback((dayId: number) => run(() => api.removeDay(tripId, dayId)), [run, tripId]);
  const addStop = useCallback((dayId: number, placeId: number) => run(() => api.addStop(tripId, dayId, placeId)), [run, tripId]);
  const removeStop = useCallback((stopId: number) => run(() => api.removeStop(tripId, stopId)), [run, tripId]);

  /** Moves a stop one place up (-1) or down (+1) inside its day. */
  const moveStop = useCallback(
    (dayId: number, stopId: number, direction: -1 | 1) => {
      const day = trip?.days.find((candidate) => candidate.id === dayId);
      if (!day) return Promise.resolve<MutationResult>({ ok: false });
      const ids = day.stops.map((stop) => stop.id);
      const from = ids.indexOf(stopId);
      const to = from + direction;
      if (from < 0 || to < 0 || to >= ids.length) return Promise.resolve<MutationResult>({ ok: true });
      [ids[from], ids[to]] = [ids[to], ids[from]];
      return run(() => api.reorderStops(tripId, dayId, ids));
    },
    [run, trip, tripId]
  );

  const deleteTrip = useCallback(async (): Promise<boolean> => {
    setIsBusy(true);
    try {
      await api.deleteTrip(tripId);
      return true;
    } catch {
      return false;
    } finally {
      setIsBusy(false);
    }
  }, [tripId]);

  return { trip, error, isBusy, rename, addDay, removeDay, addStop, removeStop, moveStop, deleteTrip };
}
