import { useCallback, useEffect, useState } from 'react';

import type { OnboardingSelections } from '../../types/onboarding';
import { buildFeed } from './feed.api';
import type { Place } from '../places/places.types';

/**
 * Owns just the feed slice — HomeScreen also fetches islands (a separate,
 * not-yet-migrated concern) and orchestrates both independently, per the
 * strangler-pattern approach: each feature migrates without waiting on the
 * others.
 */
export function useFeedViewModel(selections: OnboardingSelections) {
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    return buildFeed(selections)
      .then((result) => {
        setPlaces(result.places);
        setError(false);
      })
      .catch(() => setError(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { places, error, refresh: load };
}
