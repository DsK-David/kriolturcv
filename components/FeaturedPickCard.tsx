import { LinearGradient } from 'expo-linear-gradient';
import { PathIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { colors, fonts, radii, spacing, type, withAlpha } from '../theme';

type FeaturedPickCardProps = {
  island: string;
  name: string;
  description: string;
  onPress?: () => void;
};

/**
 * Same visual slot as the source design's "Your Plan · Day X of Y" card —
 * but there's no trip/itinerary data model yet, so faking a day count would
 * be misleading. This surfaces the top feed pick instead, honestly labeled.
 */
export function FeaturedPickCard({ island, name, description, onPress }: FeaturedPickCardProps) {
  const { t } = useTranslation();
  const scale = useSharedValue(1);

  const pressAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.cardBorder, pressAnimatedStyle]}>
      <Pressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withTiming(0.97, { duration: 100 });
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: 150 });
        }}
        accessibilityRole="button"
        accessibilityLabel={name}>
        <LinearGradient
          colors={[withAlpha(colors.accent800, 0.5), withAlpha(colors.backgroundElevated, 0.5)]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}>
          <View style={styles.eyebrowRow}>
            <PathIcon size={15} weight="fill" color={colors.accent} />
            <Text style={styles.eyebrow}>{t('home.featuredPick.eyebrow', { island })}</Text>
          </View>
          <Text style={styles.title}>{name}</Text>
          <Text style={styles.subtitle} numberOfLines={2}>
            {description}
          </Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cardBorder: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.accent800,
    overflow: 'hidden',
  },
  card: {
    padding: spacing.md,
    gap: 4,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    letterSpacing: 1,
    color: colors.accent300,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.bodyLg.size,
    lineHeight: type.bodyLg.lineHeight,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    lineHeight: type.caption.lineHeight,
    color: colors.neutral400,
  },
});
