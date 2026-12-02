import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Toast } from '../../components/Toast';
import { ReviewFormModal } from '../reviews/ReviewFormModal';
import { useReviewsViewModel } from '../reviews/useReviewsViewModel';

type ArrivalReviewSheetProps = {
  placeId: number;
  userId: number | undefined;
};

/**
 * Opens pre-filled the moment "ir até" detects arrival — same ReviewFormModal
 * + useReviewsViewModel + Toast trio ReviewsSection already uses on
 * PlaceDetailScreen, just started open instead of behind a button (see the
 * krioltur-improvement plan's Fase C: the experience is freshest right when
 * you arrive). Mount this only once a destination is actually reached —
 * `useReviewsViewModel` fetches on mount, so mounting it unconditionally
 * would mean an extra request per place shown on the map.
 */
export function ArrivalReviewSheet({ placeId, userId }: ArrivalReviewSheetProps) {
  const { t } = useTranslation();
  const vm = useReviewsViewModel(placeId, userId);
  const [isModalVisible, setIsModalVisible] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  async function handleSubmit() {
    const wasEditing = vm.myReview !== null;
    const succeeded = await vm.submit();
    if (succeeded) {
      setToastMessage(t(wasEditing ? 'placeDetail.reviews.thanksEdit' : 'placeDetail.reviews.thanksNew'));
    }
    return succeeded;
  }

  return (
    <>
      <ReviewFormModal
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        isEditing={vm.myReview !== null}
        rating={vm.draftRating}
        onRatingChange={vm.setDraftRating}
        comment={vm.draftComment}
        onCommentChange={vm.setDraftComment}
        error={vm.error}
        isSubmitting={vm.isSubmitting}
        onSubmit={handleSubmit}
        onDelete={vm.remove}
      />
      <Toast message={toastMessage} onHide={() => setToastMessage(null)} />
    </>
  );
}
