import { useCallback, useEffect, useState } from 'react';

import { fetchIslands, type IslandRecord } from '../../api/islands';

/** Every island for the Islands tab (GET /islands). `islands` is null until the first answer. */
export function useIslandsViewModel() {
  const [islands, setIslands] = useState<IslandRecord[] | null>(null);
  const [error, setError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      const { islands: result } = await fetchIslands();
      // Featured islands first (the ones the product highlights), then alphabetical.
      setIslands([...result].sort((a, b) => b.featured - a.featured || a.name.localeCompare(b.name)));
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    await load();
    setIsRefreshing(false);
  }, [load]);

  return { islands, error, isRefreshing, refresh };
}
