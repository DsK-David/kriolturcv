import { useEffect, useState } from 'react';

import { checkLike, fetchAllPlaces, toggleLike } from '../places/places.api';
import type { MapPin } from './map.types';

// Real `tourist_places.category` values — same list SearchScreen filters by.
export const MAP_CATEGORIES = ['praia', 'montanha', 'natureza', 'historia', 'cultura'] as const;

export function useMapViewModel() {
  const [allPins, setAllPins] = useState<MapPin[] | null>(null);
  const [error, setError] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedPin, setSelectedPinState] = useState<MapPin | null>(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchAllPlaces()
      .then((places) => {
        if (cancelled) return;
        setAllPins(
          places.map((place) => ({
            id: place.id,
            name: place.name,
            island: place.island,
            category: place.category,
            description: place.description,
            latitude: place.latitude,
            longitude: place.longitude,
            rating: place.rating,
            likes: place.likes,
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const pins = activeCategory ? allPins?.filter((pin) => pin.category === activeCategory) ?? null : allPins;

  function selectPin(pin: MapPin | null) {
    setSelectedPinState(pin);
    if (!pin) return;

    setLikeCount(pin.likes);
    checkLike(pin.id)
      .then((result) => setLiked(result.liked))
      .catch(() => setLiked(false));
  }

  async function toggleSelectedLike() {
    if (!selectedPin) return;
    try {
      const result = await toggleLike(selectedPin.id);
      setLiked(result.liked);
      setLikeCount(result.likes);
    } catch {
      // Same as PlaceDetailScreen: silently ignored if unauthenticated/offline —
      // like state just doesn't change, the map stays fully usable.
    }
  }

  return {
    pins,
    error,
    activeCategory,
    setActiveCategory,
    selectedPin,
    selectPin,
    liked,
    likeCount,
    toggleSelectedLike,
  };
}
