import { useTranslation } from 'react-i18next';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing } from '../theme';

// Not a real field — tourist_places has no difficulty rating. Derived from
// the real `category` as a rough, honest-effort estimate, same spirit as
// the interest_tags category backfill on the backend.
const CATEGORY_DIFFICULTY: Record<string, 'easy' | 'moderate' | 'hard'> = {
  montanha: 'hard',
  natureza: 'moderate',
  praia: 'easy',
  historia: 'easy',
  cultura: 'easy',
};

type ExperienceCardProps = {
  photoUrl: string;
  island: string;
  name: string;
  category: string;
  rating: number;
  entryPrice: string | null;
};

export function ExperienceCard({ photoUrl, island, name, category, rating, entryPrice }: ExperienceCardProps) {
  const { t } = useTranslation();
  const difficulty = CATEGORY_DIFFICULTY[category];

  return (
    <View style={styles.card}>
      <Image source={{ uri: photoUrl }} style={styles.thumbnail} resizeMode="cover" />
      <View style={styles.body}>
        <Text style={styles.island}>{island}</Text>
        <Text style={styles.name} numberOfLines={2}>
          {name}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>★ {rating.toFixed(1)}</Text>
          {difficulty && <Text style={styles.meta}>· {t(`home.difficulty.${difficulty}`)}</Text>}
          {entryPrice && <Text style={styles.meta}>· {entryPrice}</Text>}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.chipBackground,
  },
  thumbnail: {
    width: 64,
    height: 64,
    borderRadius: radii.sm,
    backgroundColor: colors.backgroundElevated,
  },
  body: {
    flex: 1,
    justifyContent: 'center',
    gap: 2,
  },
  island: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  name: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textSecondary,
  },
});
