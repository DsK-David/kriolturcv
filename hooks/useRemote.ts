import { useCallback, useEffect, useState } from 'react';

/**
 * Loads remote data with an explicit retry. `version` lets a parent ask for a
 * silent reload (the data already on screen stays while it refreshes).
 */
export function useRemote<T>(load: () => Promise<T>, version = 0) {
  const [data, setData] = useState<T | null>(null);
  const [hasError, setHasError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setHasError(false);

    load()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((error) => {
        console.warn('Request failed', error);
        if (!cancelled) setHasError(true);
      });

    return () => {
      cancelled = true;
    };
    // `load` is a stable module-level function in every caller.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt, version]);

  const retry = useCallback(() => setAttempt((current) => current + 1), []);

  return { data, hasError, retry };
}
