import { useEffect, useState } from 'react';

import { fetchLikedPlaces } from './places.api';
import type { PlaceDetail } from './places.types';

export function useLikedPlacesViewModel() {
  const [places, setPlaces] = useState<PlaceDetail[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchLikedPlaces()
      .then((result) => {
        if (!cancelled) setPlaces(result);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { places, error };
}
