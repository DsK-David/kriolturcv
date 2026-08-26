import { CheckCircleIcon } from 'phosphor-react-native';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ZoomIn,
  ZoomOut,
} from 'react-native-reanimated';

import { colors, fonts, radii, spacing, withAlpha } from '../theme';

const SELECT_EASE = Easing.bezier(0.4, 0, 0.2, 1);
const SELECT_DURATION = 280;
// Precomputed outside the worklet below: withAlpha isn't marked 'worklet' and
// lives in another file, so calling it from inside useAnimatedStyle would
// crash on the UI thread.
const IDLE_BADGE_COLOR = withAlpha(colors.overlayLight, 0.06);

type LanguageOptionCardProps = {
  code: string;
  nativeName: string;
  selected: boolean;
  onPress: () => void;
};

export function LanguageOptionCard({ code, nativeName, selected, onPress }: LanguageOptionCardProps) {
  const pressScale = useSharedValue(1);
  const selectedProgress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    selectedProgress.value = withTiming(selected ? 1 : 0, { duration: SELECT_DURATION, easing: SELECT_EASE });
  }, [selected, selectedProgress]);

  const pressAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  const selectedOverlayStyle = useAnimatedStyle(() => ({
    opacity: selectedProgress.value,
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      selectedProgress.value,
      [0, 1],
      [IDLE_BADGE_COLOR, colors.accent]
    ),
  }));

  const badgeLabelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(selectedProgress.value, [0, 1], [colors.textSecondary, colors.background]),
  }));

  const nameStyle = useAnimatedStyle(() => ({
    color: interpolateColor(selectedProgress.value, [0, 1], [colors.textSecondary, colors.textPrimary]),
  }));

  return (
    <Animated.View style={pressAnimatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          pressScale.value = withTiming(0.97, { duration: 100 });
        }}
        onPressOut={() => {
          pressScale.value = withTiming(1, { duration: 150 });
        }}
        style={styles.card}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={nativeName}>
        <Animated.View style={[styles.selectedOverlay, selectedOverlayStyle]} pointerEvents="none" />

        <Animated.View style={[styles.badge, badgeStyle]}>
          <Animated.Text style={[styles.badgeLabel, badgeLabelStyle]}>{code}</Animated.Text>
        </Animated.View>
        <Animated.Text style={[styles.name, nameStyle]}>{nativeName}</Animated.Text>
        {selected && (
          <Animated.View entering={ZoomIn.duration(220)} exiting={ZoomOut.duration(120)}>
            <CheckCircleIcon size={22} weight="fill" color={colors.accent} />
          </Animated.View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
    overflow: 'hidden',
  },
  selectedOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  badge: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    letterSpacing: 0.5,
  },
  name: {
    flex: 1,
    fontFamily: fonts.bodySemiBold,
    fontSize: 16,
  },
});
