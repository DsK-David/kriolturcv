import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing, type } from '../theme';

export type FilterOption = { id: string; label: string; dotColor?: string };

type FilterChipsProps = {
  options: FilterOption[];
  /** `null` selects the "all" chip. */
  selected: string | null;
  allLabel: string;
  onSelect: (id: string | null) => void;
};

export function FilterChips({ options, selected, allLabel, onSelect }: FilterChipsProps) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {[{ id: '', label: allLabel } as FilterOption, ...options].map((option) => {
        const id = option.id || null;
        const isSelected = selected === id;
        return (
          <Pressable
            key={option.id || 'all'}
            onPress={() => onSelect(id)}
            style={[styles.chip, isSelected && styles.chipSelected]}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}>
            {option.dotColor && <View style={[styles.dot, { backgroundColor: option.dotColor }]} />}
            <Text style={[styles.label, isSelected && styles.labelSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.backgroundElevated,
  },
  chipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accent800,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.neutral300,
  },
  labelSelected: {
    color: colors.accent100,
  },
});
