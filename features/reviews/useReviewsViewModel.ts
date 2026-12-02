import { useCallback, useEffect, useState } from 'react';

import { deleteReview, fetchReviews, submitReview } from './reviews.api';
import type { Review } from './reviews.types';

/**
 * Owns all reviews state/behavior for one place — the "View" (ReviewsSection)
 * only renders what this returns and forwards user events back into it. It
 * doesn't know `fetch` exists.
 *
 * `onPlaceRatingChanged` is how this tells its parent screen "go re-fetch the
 * place" without needing to know about the Place entity itself — Places
 * hasn't been migrated to this pattern yet (that's a later phase), so this
 * stays a callback instead of a shared store.
 */
export function useReviewsViewModel(placeId: number, userId: number | undefined, onPlaceRatingChanged?: () => void) {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [draftRating, setDraftRating] = useState(0);
  const [draftComment, setDraftComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<'validation' | 'submit' | null>(null);

  const myReview = userId ? reviews?.find((review) => review.user_id === userId) ?? null : null;

  const load = useCallback(() => {
    return fetchReviews(placeId).then(setReviews);
  }, [placeId]);

  useEffect(() => {
    let cancelled = false;
    load().catch(() => {
      if (!cancelled) setReviews([]);
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  useEffect(() => {
    if (myReview) {
      setDraftRating(myReview.rating);
      setDraftComment(myReview.comment);
    }
  }, [myReview]);

  /** Returns whether it succeeded, so the modal that hosts this form knows when to close itself. */
  async function submit(): Promise<boolean> {
    if (draftRating === 0 || draftComment.trim().length === 0 || isSubmitting) {
      setError('validation');
      return false;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      await submitReview(placeId, { rating: draftRating, comment: draftComment.trim() });
      await load();
      onPlaceRatingChanged?.();
      return true;
    } catch {
      setError('submit');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  async function remove(): Promise<boolean> {
    if (isSubmitting) return false;
    setIsSubmitting(true);
    try {
      await deleteReview(placeId);
      setDraftRating(0);
      setDraftComment('');
      await load();
      onPlaceRatingChanged?.();
      return true;
    } catch {
      setError('submit');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    reviews,
    myReview,
    draftRating,
    draftComment,
    isSubmitting,
    error,
    setDraftRating,
    setDraftComment,
    submit,
    remove,
  };
}
