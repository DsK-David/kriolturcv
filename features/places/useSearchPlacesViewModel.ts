import { useEffect, useRef, useState } from 'react';

import { searchPlaces, searchPlacesByCategory } from './places.api';
import type { PlaceDetail } from './places.types';

const DEBOUNCE_MS = 300;

// Real `tourist_places.category` values (see backend seeds) — not invented
// example content, so a chip tap always returns a real, exact-matching set.
export const SEARCH_CATEGORIES = ['praia', 'montanha', 'natureza', 'historia', 'cultura'] as const;

export function useSearchPlacesViewModel() {
  const [query, setQueryState] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [results, setResults] = useState<PlaceDetail[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const requestId = useRef(0);

  // Typing and picking a category chip are mutually exclusive — each one
  // clears the other, so there's only ever one active way of filtering.
  function setQuery(value: string) {
    setActiveCategory(null);
    setQueryState(value);
  }

  function selectCategory(category: string) {
    setQueryState('');
    setActiveCategory((current) => (current === category ? null : category));
  }

  useEffect(() => {
    if (activeCategory) {
      setIsSearching(true);
      const currentRequest = ++requestId.current;
      searchPlacesByCategory(activeCategory)
        .then((places) => {
          if (requestId.current === currentRequest) {
            setResults(places);
            setIsSearching(false);
          }
        })
        .catch(() => {
          if (requestId.current === currentRequest) {
            setResults([]);
            setIsSearching(false);
          }
        });
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length === 0) {
      setResults(null);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const currentRequest = ++requestId.current;
    const timeoutId = setTimeout(() => {
      searchPlaces(trimmed)
        .then((places) => {
          if (requestId.current === currentRequest) {
            setResults(places);
            setIsSearching(false);
          }
        })
        .catch(() => {
          if (requestId.current === currentRequest) {
            setResults([]);
            setIsSearching(false);
          }
        });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [query, activeCategory]);

  return { query, setQuery, activeCategory, selectCategory, results, isSearching };
}
