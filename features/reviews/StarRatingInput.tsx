import { StarIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, spacing } from '../../theme';

type StarRatingInputProps = {
  value: number;
  onChange: (value: number) => void;
  size?: number;
};

export function StarRatingInput({ value, onChange, size = 28 }: StarRatingInputProps) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable
          key={star}
          onPress={() => onChange(star)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={`${star}`}
          accessibilityState={{ selected: star <= value }}>
          <StarIcon
            size={size}
            weight={star <= value ? 'fill' : 'regular'}
            color={star <= value ? colors.accent400 : colors.neutral600}
          />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
});
