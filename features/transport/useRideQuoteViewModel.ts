import { useCallback, useRef, useState } from 'react';

import { fetchRideQuote } from './transport.api';
import type { Coordinate, RideQuote } from './transport.types';

/**
 * Imperative like useDirectionsViewModel: the quote is fetched when the user
 * picks "car" (not on every GPS tick, which would re-ask the partner constantly).
 * Failing is never an error state for the screen: no quote just means no ride option.
 */
export function useRideQuoteViewModel() {
  const [quote, setQuote] = useState<RideQuote | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  // Drops answers that arrive after the user switched place or mode.
  const requestId = useRef(0);

  const load = useCallback(async (origin: Coordinate, destination: Coordinate): Promise<RideQuote | null> => {
    const id = ++requestId.current;
    setIsLoading(true);
    try {
      const result = await fetchRideQuote(origin, destination);
      if (id !== requestId.current) return null;
      setQuote(result);
      return result;
    } catch {
      if (id !== requestId.current) return null;
      setQuote({ available: false, reason: 'UNAVAILABLE' });
      return null;
    } finally {
      if (id === requestId.current) setIsLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    requestId.current += 1;
    setQuote(null);
    setIsLoading(false);
  }, []);

  return { quote, isLoading, load, clear };
}

/** True when the quote is past its validity and should be re-fetched before handing off. */
export function isQuoteExpired(quote: RideQuote | null, now = Date.now()): boolean {
  return !quote || !quote.available || new Date(quote.expiresAt).getTime() <= now;
}
