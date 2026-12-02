import { useEffect, useState } from 'react';

import { fetchPlacesByIsland } from './places.api';
import type { PlaceDetail } from './places.types';

export function usePlacesByIslandViewModel(islandName: string) {
  const [places, setPlaces] = useState<PlaceDetail[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setPlaces(null);
    setError(false);

    fetchPlacesByIsland(islandName)
      .then((result) => {
        if (!cancelled) setPlaces(result);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [islandName]);

  return { places, error };
}
