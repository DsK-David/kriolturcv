import type { Icon } from 'phosphor-react-native';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fonts, radii, spacing } from '../theme';

export type InterestOption = {
  id: string;
  label: string;
  icon: Icon;
};

type InterestChipProps = InterestOption & {
  selected: boolean;
  onPress: (id: string) => void;
};

export function InterestChip({ id, label, icon: OptionIcon, selected, onPress }: InterestChipProps) {
  const color = selected ? colors.accent200 : colors.neutral300;

  return (
    <Pressable
      onPress={() => onPress(id)}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}>
      <OptionIcon size={15} weight={selected ? 'fill' : 'regular'} color={color} />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'transparent',
  },
  chipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 13,
  },
});
