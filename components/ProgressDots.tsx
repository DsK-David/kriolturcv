import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radii, spacing } from '../theme';

type ProgressDotsProps = {
  total: number;
  activeIndex: number;
  /** When provided, each dot becomes tappable and jumps to that index. */
  onDotPress?: (index: number) => void;
};

export function ProgressDots({ total, activeIndex, onDotPress }: ProgressDotsProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: total }, (_, index) => {
        const dot = <View style={[styles.dot, index === activeIndex && styles.dotActive]} />;

        if (!onDotPress) {
          return <View key={index}>{dot}</View>;
        }

        return (
          <Pressable
            key={index}
            onPress={() => onDotPress(index)}
            hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={`Go to slide ${index + 1}`}
            accessibilityState={{ selected: index === activeIndex }}>
            {dot}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: radii.full,
    backgroundColor: colors.progressInactive,
  },
  dotActive: {
    width: 20,
    backgroundColor: colors.accent,
  },
});
