import { MinusIcon, PlusIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts, radii, spacing, type } from '../../theme';
import { DEFAULT_TRIP_DAYS, MAX_DAYS_PER_TRIP, MAX_TITLE_LENGTH } from './trips.types';

type CreateTripSheetProps = {
  visible: boolean;
  isCreating: boolean;
  /** Message from the server when the last attempt was refused (e.g. trip limit reached). */
  errorMessage: string | null;
  onCreate: (title: string, days: number) => void;
  onClose: () => void;
};

export function CreateTripSheet({ visible, isCreating, errorMessage, onCreate, onClose }: CreateTripSheetProps) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [days, setDays] = useState(DEFAULT_TRIP_DAYS);

  useEffect(() => {
    if (visible) {
      setTitle('');
      setDays(DEFAULT_TRIP_DAYS);
    }
  }, [visible]);

  const trimmed = title.trim();
  const canSubmit = trimmed.length > 0 && !isCreating;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('trips.cancel')} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap} pointerEvents="box-none">
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{t('trips.createTitle')}</Text>

          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder={t('trips.titlePlaceholder')}
            placeholderTextColor={colors.textMuted}
            maxLength={MAX_TITLE_LENGTH}
            autoFocus
            style={styles.input}
          />

          <View style={styles.stepperRow}>
            <Text style={styles.stepperLabel}>{t('trips.howManyDays')}</Text>
            <View style={styles.stepper}>
              <Pressable
                onPress={() => setDays((current) => Math.max(1, current - 1))}
                disabled={days <= 1}
                style={[styles.stepButton, days <= 1 && styles.stepDisabled]}
                accessibilityRole="button"
                accessibilityLabel={t('trips.fewerDays')}>
                <MinusIcon size={16} color={colors.textPrimary} />
              </Pressable>
              <Text style={styles.stepValue} accessibilityLiveRegion="polite">
                {days}
              </Text>
              <Pressable
                onPress={() => setDays((current) => Math.min(MAX_DAYS_PER_TRIP, current + 1))}
                disabled={days >= MAX_DAYS_PER_TRIP}
                style={[styles.stepButton, days >= MAX_DAYS_PER_TRIP && styles.stepDisabled]}
                accessibilityRole="button"
                accessibilityLabel={t('trips.moreDays')}>
                <PlusIcon size={16} color={colors.textPrimary} />
              </Pressable>
            </View>
          </View>

          {errorMessage && <Text style={styles.error}>{errorMessage}</Text>}

          <Pressable
            onPress={() => onCreate(trimmed, days)}
            disabled={!canSubmit}
            style={[styles.button, !canSubmit && styles.buttonDisabled]}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSubmit }}>
            {isCreating ? <ActivityIndicator size="small" color={colors.background} /> : <Text style={styles.buttonLabel}>{t('trips.create')}</Text>}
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
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stepperLabel: { fontFamily: fonts.bodyMedium, fontSize: type.body.size, color: colors.textSecondary },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stepButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  stepDisabled: { opacity: 0.35 },
  stepValue: { minWidth: 24, textAlign: 'center', fontFamily: fonts.bodySemiBold, fontSize: type.subtitle.size, color: colors.textPrimary },
  error: { fontFamily: fonts.bodyMedium, fontSize: type.footnote.size, color: colors.danger, textAlign: 'center' },
  button: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: radii.full, backgroundColor: colors.accent },
  buttonDisabled: { opacity: 0.4 },
  buttonLabel: { fontFamily: fonts.bodySemiBold, fontSize: type.body.size, color: colors.background },
});
