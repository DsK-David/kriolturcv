import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { colors, fonts, radii, spacing, type } from '../theme';

type ScreenStateProps = {
  hasError: boolean;
  onRetry: () => void;
};

/** Loading spinner, or an error message with a way out. */
export function ScreenState({ hasError, onRetry }: ScreenStateProps) {
  const { t } = useTranslation();

  if (!hasError) {
    return (
      <View style={styles.root}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Text style={styles.message}>{t('common.loadError')}</Text>
      <Pressable onPress={onRetry} style={styles.button} accessibilityRole="button">
        <Text style={styles.buttonLabel}>{t('common.retry')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
  },
  message: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  button: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  buttonLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.accent,
  },
});
