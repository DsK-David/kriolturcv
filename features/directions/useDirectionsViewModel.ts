import { useState } from 'react';

import { fetchRoute } from './directions.api';
import type { Coordinate, Route, TransportProfile } from './directions.types';

/**
 * Imperative on purpose — fetching happens when a transport mode is picked,
 * or when the screen explicitly asks to recalculate (see MapScreen's
 * deviation check), never automatically just because the live origin
 * coordinate ticked — that would refire the API on every GPS update.
 */
export function useDirectionsViewModel() {
  const [route, setRoute] = useState<Route | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);

  async function loadRoute(origin: Coordinate, destination: Coordinate, profile: TransportProfile) {
    setIsLoading(true);
    setError(false);
    try {
      const result = await fetchRoute(origin, destination, profile);
      setRoute(result);
    } catch {
      setError(true);
    } finally {
      setIsLoading(false);
    }
  }

  function clear() {
    setRoute(null);
    setError(false);
  }

  return { route, isLoading, error, loadRoute, clear };
}
