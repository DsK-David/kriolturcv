import { CheckCircleIcon, StarIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { FadeImage } from '../../components/FadeImage';
import { optimizedImageUrl } from '../../lib/imageUrl';
import { colors, fonts, radii, spacing, type } from '../../theme';
import type { GuideAvailability, GuideRecord } from './guides.types';

const AVATAR_SIZE = 64;

export const AVAILABILITY_COLOR: Record<GuideAvailability, string> = {
  available: '#4ADE80',
  busy: '#FBBF24',
  offline: colors.neutral600,
};

type GuideCardProps = {
  guide: GuideRecord;
  onPress: () => void;
};

export function GuideCard({ guide, onPress }: GuideCardProps) {
  const { t } = useTranslation();
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const rating = Number(guide.rating);

  return (
    <Animated.View style={pressStyle}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withTiming(0.98, { duration: 100 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 150 });
        }}
        style={styles.card}
        accessibilityRole="button"
        accessibilityLabel={guide.name}>
        <FadeImage uri={optimizedImageUrl(guide.avatar, AVATAR_SIZE)} style={styles.avatar} />
        <View style={styles.body}>
          <View style={styles.nameRow}>
            <Text style={styles.name} numberOfLines={1}>
              {guide.name}
            </Text>
            {guide.verified && (
              <View accessible accessibilityLabel={t('guides.verified')}>
                <CheckCircleIcon size={15} weight="fill" color={colors.accent} />
              </View>
            )}
          </View>
          <Text style={styles.meta} numberOfLines={1}>
            {guide.island} · {guide.specialties.slice(0, 2).join(', ')}
          </Text>
          <View style={styles.metaRow}>
            <StarIcon size={11} weight="fill" color={colors.accent400} />
            <Text style={styles.meta}>
              {rating.toFixed(1)} ({guide.review_count})
            </Text>
            <Text style={styles.meta}>· {t('guides.perHour', { rate: guide.hourly_rate })}</Text>
          </View>
        </View>
        <View style={styles.availability} accessible accessibilityLabel={t(`guides.availability.${guide.availability}`)}>
          <View style={[styles.dot, { backgroundColor: AVAILABILITY_COLOR[guide.availability] }]} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.backgroundElevated,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: radii.full,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  name: {
    flexShrink: 1,
    fontFamily: fonts.bodySemiBold,
    fontSize: type.bodyLg.size,
    lineHeight: type.bodyLg.lineHeight,
    color: colors.textPrimary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: type.footnote.size,
    lineHeight: type.footnote.lineHeight,
    color: colors.textSecondary,
  },
  availability: {
    alignSelf: 'flex-start',
    paddingTop: spacing.xs,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: radii.full,
  },
});
