import { useCallback, useEffect, useRef, useState } from 'react';

import { fetchGuides } from './guides.api';
import type { GuideRecord } from './guides.types';

/** Guides list with an island filter and a "verified only" switch. `guides` is null while loading. */
export function useGuidesViewModel() {
  const [island, setIsland] = useState<string | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [guides, setGuides] = useState<GuideRecord[] | null>(null);
  const [error, setError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  // Drops answers from a previous filter that arrive after the user changed it.
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setError(false);
    try {
      const { guides: result } = await fetchGuides({ island, verifiedOnly });
      if (id === requestId.current) setGuides(result);
    } catch {
      if (id === requestId.current) setError(true);
    }
  }, [island, verifiedOnly]);

  useEffect(() => {
    setGuides(null);
    load();
  }, [load]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await load();
    setIsRefreshing(false);
  }, [load]);

  return { guides, error, island, setIsland, verifiedOnly, setVerifiedOnly, isRefreshing, refresh };
}
