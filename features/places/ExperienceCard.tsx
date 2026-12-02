import { StarIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { FadeImage } from '../../components/FadeImage';
import { optimizedImageUrl } from '../../lib/imageUrl';
import { colors, fonts, radii, spacing, type } from '../../theme';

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

const THUMBNAIL_SIZE = 64;

type ExperienceCardProps = {
  photoUrl: string;
  island: string;
  name: string;
  category: string;
  rating: number;
  entryPrice: string | null;
  onPress?: () => void;
};

export function ExperienceCard({ photoUrl, island, name, category, rating, entryPrice, onPress }: ExperienceCardProps) {
  const { t } = useTranslation();
  const difficulty = CATEGORY_DIFFICULTY[category];
  const scale = useSharedValue(1);

  const pressAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={pressAnimatedStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withTiming(0.97, { duration: 100 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 150 });
        }}
        style={styles.card}
        accessibilityRole="button"
        accessibilityLabel={name}>
        <FadeImage uri={optimizedImageUrl(photoUrl, THUMBNAIL_SIZE)} style={styles.thumbnail} />
        <View style={styles.body}>
          <Text style={styles.island}>{island}</Text>
          <Text style={styles.name} numberOfLines={2}>
            {name}
          </Text>
          <View style={styles.metaRow}>
            <View style={styles.ratingRow}>
              <StarIcon size={11} weight="fill" color={colors.accent400} />
              <Text style={styles.meta}>{rating.toFixed(1)}</Text>
            </View>
            {difficulty && <Text style={styles.meta}>· {t(`home.difficulty.${difficulty}`)}</Text>}
            {entryPrice && <Text style={styles.meta}>· {entryPrice}</Text>}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  thumbnail: {
    width: THUMBNAIL_SIZE,
    height: THUMBNAIL_SIZE,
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
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    letterSpacing: 1,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  name: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.textSecondary,
  },
});
