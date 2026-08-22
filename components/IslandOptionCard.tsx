import { useEffect } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { colors, fonts, radii, spacing } from '../theme';

const SELECT_EASE = Easing.bezier(0.4, 0, 0.2, 1);
const SELECT_DURATION = 280;

type IslandOptionCardProps = {
  name: string;
  subtitle: string;
  selected: boolean;
  onPress: () => void;
  fullWidth?: boolean;
};

export function IslandOptionCard({ name, subtitle, selected, onPress, fullWidth }: IslandOptionCardProps) {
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

  const subtitleStyle = useAnimatedStyle(() => ({
    color: interpolateColor(selectedProgress.value, [0, 1], [colors.textMuted, colors.accent]),
  }));

  return (
    <Animated.View style={[pressAnimatedStyle, fullWidth && styles.fullWidth]}>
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
        accessibilityLabel={name}>
        <Animated.View style={[styles.selectedOverlay, selectedOverlayStyle]} pointerEvents="none" />
        <Text style={styles.name}>{name}</Text>
        <Animated.Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Animated.Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
  card: {
    minHeight: 76,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
    justifyContent: 'center',
    gap: 2,
    overflow: 'hidden',
  },
  selectedOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  name: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
  },
});
