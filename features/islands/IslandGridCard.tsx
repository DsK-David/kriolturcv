import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import type { IslandRecord } from '../../api/islands';
import { FadeImage } from '../../components/FadeImage';
import { optimizedImageUrl } from '../../lib/imageUrl';
import { colors, fonts, radii, spacing, type } from '../../theme';

const FALLBACK_PHOTO = require('../../assets/welcome.jpg');
const PHOTO_WIDTH = 220;

type IslandGridCardProps = {
  island: IslandRecord;
  onPress: () => void;
};

export function IslandGridCard({ island, onPress }: IslandGridCardProps) {
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[styles.cell, pressStyle]}>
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
        accessibilityLabel={`${island.name}, ${island.main_town}`}>
        {island.photo_url ? (
          <FadeImage uri={optimizedImageUrl(island.photo_url, PHOTO_WIDTH)} style={styles.photo} />
        ) : (
          <Image source={FALLBACK_PHOTO} style={styles.photo} resizeMode="cover" />
        )}
        <View style={styles.text}>
          <Text style={styles.name} numberOfLines={1}>
            {island.name}
          </Text>
          <Text style={styles.town} numberOfLines={1}>
            {island.main_town}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
  },
  card: {
    gap: spacing.sm,
  },
  photo: {
    width: '100%',
    aspectRatio: 1.1,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundElevated,
  },
  text: {
    gap: 2,
  },
  name: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.bodyLg.size,
    lineHeight: type.bodyLg.lineHeight,
    color: colors.textPrimary,
  },
  town: {
    fontFamily: fonts.body,
    fontSize: type.footnote.size,
    color: colors.textSecondary,
  },
});
