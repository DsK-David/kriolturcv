import { CheckCircleIcon } from 'phosphor-react-native';
import { useEffect } from 'react';
import { Modal, StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, radii, spacing, type } from '../theme';

const AUTO_DISMISS_MS = 2500;

type ToastProps = {
  message: string | null;
  onHide: () => void;
};

/**
 * Brief, non-interactive confirmation banner — auto-dismisses, no tap
 * required. Wrapped in its own transparent Modal so it always renders full-
 * screen regardless of where it's mounted (no need to lift state up to a
 * screen-level component just to get the right stacking context).
 */
export function Toast({ message, onHide }: ToastProps) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!message) return;
    const timeout = setTimeout(onHide, AUTO_DISMISS_MS);
    return () => clearTimeout(timeout);
  }, [message, onHide]);

  return (
    <Modal transparent visible={message !== null} animationType="none" statusBarTranslucent>
      {message && (
        <Animated.View
          style={[styles.root, { bottom: insets.bottom + spacing.lg }]}
          entering={FadeInDown.duration(220)}
          exiting={FadeOutDown.duration(180)}
          pointerEvents="none">
          <CheckCircleIcon size={18} weight="fill" color={colors.accent400} />
          <Text style={styles.text}>{message}</Text>
        </Animated.View>
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundElevated,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  text: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.textPrimary,
  },
});
