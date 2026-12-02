import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts, radii, spacing, type } from '../../theme';
import { MAX_TITLE_LENGTH } from './trips.types';

type TextPromptSheetProps = {
  visible: boolean;
  title: string;
  initialValue?: string;
  placeholder?: string;
  submitLabel: string;
  onSubmit: (value: string) => void;
  onClose: () => void;
};

/** Small bottom sheet with one text field (used to rename an itinerary). Submit is disabled while empty. */
export function TextPromptSheet({ visible, title, initialValue = '', placeholder, submitLabel, onSubmit, onClose }: TextPromptSheetProps) {
  const { t } = useTranslation();
  const [value, setValue] = useState(initialValue);

  // Every opening starts from the current value.
  useEffect(() => {
    if (visible) setValue(initialValue);
  }, [visible, initialValue]);

  const trimmed = value.trim();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('trips.cancel')} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap} pointerEvents="box-none">
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder={placeholder}
            placeholderTextColor={colors.textMuted}
            maxLength={MAX_TITLE_LENGTH}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={() => trimmed && onSubmit(trimmed)}
            style={styles.input}
          />
          <Pressable
            onPress={() => onSubmit(trimmed)}
            disabled={!trimmed}
            style={[styles.button, !trimmed && styles.buttonDisabled]}
            accessibilityRole="button"
            accessibilityState={{ disabled: !trimmed }}>
            <Text style={styles.buttonLabel}>{submitLabel}</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.55)' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    backgroundColor: colors.backgroundElevated,
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: radii.full, backgroundColor: colors.border },
  title: { fontFamily: fonts.bodySemiBold, fontSize: type.subtitle.size, color: colors.textPrimary, textAlign: 'center' },
  input: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    fontFamily: fonts.body,
    fontSize: type.bodyLg.size,
    color: colors.textPrimary,
  },
  button: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.full, backgroundColor: colors.accent },
  buttonDisabled: { opacity: 0.4 },
  buttonLabel: { fontFamily: fonts.bodySemiBold, fontSize: type.body.size, color: colors.background },
});
