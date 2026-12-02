import { useTranslation } from 'react-i18next';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { FadeImage } from '../../components/FadeImage';
import { optimizedImageUrl } from '../../lib/imageUrl';
import { colors, fonts, radii, spacing, type } from '../../theme';
import type { TripSummary } from './trips.types';

const FALLBACK_COVER = require('../../assets/welcome.jpg');
const COVER_SIZE = 72;

type TripCardProps = {
  trip: TripSummary;
  onPress: () => void;
};

export function TripCard({ trip, onPress }: TripCardProps) {
  const { t } = useTranslation();
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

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
        accessibilityLabel={trip.title}>
        {trip.coverImage ? (
          <FadeImage uri={optimizedImageUrl(trip.coverImage, COVER_SIZE)} style={styles.cover} />
        ) : (
          <Image source={FALLBACK_COVER} style={styles.cover} resizeMode="cover" />
        )}
        <View style={styles.body}>
          <Text style={styles.title} numberOfLines={2}>
            {trip.title}
          </Text>
          <Text style={styles.meta}>
            {t('trips.daysCount', { count: trip.dayCount })} · {t('trips.placesCount', { count: trip.stopCount })}
          </Text>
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
  cover: {
    width: COVER_SIZE,
    height: COVER_SIZE,
    borderRadius: radii.md,
    backgroundColor: colors.background,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.bodyLg.size,
    lineHeight: type.bodyLg.lineHeight,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: type.footnote.size,
    color: colors.textSecondary,
  },
});
