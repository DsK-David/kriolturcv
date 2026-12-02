import { ChatCircleTextIcon, StarIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Toast } from '../../components/Toast';
import { colors, fonts, radii, spacing, type } from '../../theme';
import { ReviewFormModal } from './ReviewFormModal';
import { useReviewsViewModel } from './useReviewsViewModel';

type ReviewsSectionProps = {
  placeId: number;
  userId: number | undefined;
  onPlaceRatingChanged?: () => void;
};

/**
 * Pure View — all state and behavior live in useReviewsViewModel. Writing a
 * review happens in a modal (ReviewFormModal), not inline: a short, on-demand
 * sheet is both a better fit for a rating+comment prompt and what avoids
 * fighting keyboard-avoidance inside a long page scroll.
 */
export function ReviewsSection({ placeId, userId, onPlaceRatingChanged }: ReviewsSectionProps) {
  const { t } = useTranslation();
  const vm = useReviewsViewModel(placeId, userId, onPlaceRatingChanged);
  const [isModalVisible, setIsModalVisible] = useState(false);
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
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>
          {vm.reviews === null ? t('placeDetail.reviews.title') : t('placeDetail.reviews.count', { count: vm.reviews.length })}
        </Text>

        {userId !== undefined && (
          <Pressable onPress={() => setIsModalVisible(true)} style={styles.writeButton} accessibilityRole="button">
            <ChatCircleTextIcon size={15} color={colors.accent} />
            <Text style={styles.writeButtonLabel}>
              {t(vm.myReview ? 'placeDetail.reviews.editPrompt' : 'placeDetail.reviews.writePrompt')}
            </Text>
          </Pressable>
        )}
      </View>

      {vm.reviews && vm.reviews.length === 0 && <Text style={styles.empty}>{t('placeDetail.reviews.empty')}</Text>}

      {vm.reviews?.map((review) => (
        <View key={review.id} style={styles.item}>
          <View style={styles.itemHeader}>
            <Text style={styles.author}>{review.userName}</Text>
            <View style={styles.ratingBadge}>
              <StarIcon size={12} weight="fill" color={colors.accent400} />
              <Text style={styles.ratingText}>{review.rating.toFixed(1)}</Text>
            </View>
          </View>
          <Text style={styles.comment}>{review.comment}</Text>
          <Text style={styles.date}>{new Date(review.created_at).toLocaleDateString()}</Text>
        </View>
      ))}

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
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    letterSpacing: 1.4,
    color: colors.neutral500,
    textTransform: 'uppercase',
  },
  writeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  writeButtonLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.footnote.size,
    color: colors.accent,
  },
  empty: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.textMuted,
  },
  item: {
    gap: 4,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.textSecondary,
  },
  author: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.footnote.size,
    color: colors.textPrimary,
  },
  comment: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textSecondary,
  },
  date: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    color: colors.neutral500,
  },
});
