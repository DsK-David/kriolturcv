import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts, radii, spacing, type } from '../../theme';
import { StarRatingInput } from './StarRatingInput';

type ReviewFormModalProps = {
  visible: boolean;
  onClose: () => void;
  isEditing: boolean;
  rating: number;
  onRatingChange: (value: number) => void;
  comment: string;
  onCommentChange: (value: string) => void;
  error: 'validation' | 'submit' | null;
  isSubmitting: boolean;
  onSubmit: () => Promise<boolean>;
  onDelete: () => Promise<boolean>;
};

/**
 * Rating first, then the comment — same order every app-store review prompt
 * uses: a quick tap commits you before the higher-effort writing step. Being
 * a short, self-contained sheet (not a field buried in a long page scroll)
 * is also what sidesteps the keyboard-covering-the-input problem this
 * replaced — `KeyboardAvoidingView` alone is enough at this size.
 */
export function ReviewFormModal({
  visible,
  onClose,
  isEditing,
  rating,
  onRatingChange,
  comment,
  onCommentChange,
  error,
  isSubmitting,
  onSubmit,
  onDelete,
}: ReviewFormModalProps) {
  const { t } = useTranslation();

  async function handleSubmit() {
    const succeeded = await onSubmit();
    if (succeeded) onClose();
  }

  async function handleDelete() {
    const succeeded = await onDelete();
    if (succeeded) onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('placeDetail.reviews.close')} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.sheetWrap}
        pointerEvents="box-none">
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{t(isEditing ? 'placeDetail.reviews.editPrompt' : 'placeDetail.reviews.writePrompt')}</Text>

          <View style={styles.starsRow}>
            <StarRatingInput value={rating} onChange={onRatingChange} size={36} />
          </View>

          <TextInput
            value={comment}
            onChangeText={onCommentChange}
            placeholder={t('placeDetail.reviews.placeholder')}
            placeholderTextColor={colors.textMuted}
            multiline
            numberOfLines={4}
            style={styles.input}
          />

          {error && (
            <Text style={styles.error}>
              {t(error === 'validation' ? 'placeDetail.reviews.validationError' : 'placeDetail.reviews.submitError')}
            </Text>
          )}

          <View style={styles.actions}>
            <Pressable onPress={handleSubmit} disabled={isSubmitting} style={styles.submitButton} accessibilityRole="button">
              <Text style={styles.submitLabel}>{t(isEditing ? 'placeDetail.reviews.save' : 'placeDetail.reviews.submit')}</Text>
            </Pressable>
            {isEditing && (
              <Pressable onPress={handleDelete} disabled={isSubmitting} accessibilityRole="button">
                <Text style={styles.deleteLabel}>{t('placeDetail.reviews.delete')}</Text>
              </Pressable>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  sheetWrap: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    backgroundColor: colors.backgroundElevated,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: colors.border,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  starsRow: {
    alignItems: 'center',
  },
  input: {
    minHeight: 96,
    padding: spacing.sm,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    fontSize: type.body.size,
    textAlignVertical: 'top',
  },
  error: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    color: colors.danger,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  submitButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  submitLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: type.body.size,
    color: colors.accent,
  },
  deleteLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.danger,
    marginLeft: spacing.md,
  },
});
