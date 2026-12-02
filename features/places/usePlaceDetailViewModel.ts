import { useEffect, useState } from 'react';

import { checkLike, fetchPlaceById, toggleLike } from './places.api';
import type { PlaceDetail } from './places.types';

/** Owns place + like state for PlaceDetailScreen — the View only renders this and forwards events back into it. */
export function usePlaceDetailViewModel(placeId: number) {
  const [place, setPlace] = useState<PlaceDetail | null>(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isTogglingLike, setIsTogglingLike] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([fetchPlaceById(placeId), checkLike(placeId).catch(() => ({ liked: false }))])
      .then(([placeResult, likeResult]) => {
        if (cancelled) return;
        setPlace(placeResult);
        setLikeCount(placeResult.likes);
        setLiked(likeResult.liked);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [placeId]);

  async function toggleLikeAction() {
    if (isTogglingLike) return;
    setIsTogglingLike(true);
    try {
      const result = await toggleLike(placeId);
      setLiked(result.liked);
      setLikeCount(result.likes);
    } catch {
      // Silently ignored: like state just doesn't change, place detail
      // otherwise stays fully usable.
    } finally {
      setIsTogglingLike(false);
    }
  }

  function refetch() {
    fetchPlaceById(placeId).then(setPlace);
  }

  return { place, liked, likeCount, isTogglingLike, error, toggleLike: toggleLikeAction, refetch };
}
