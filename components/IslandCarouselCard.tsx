import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { FadeImage } from './FadeImage';
import { colors, fonts, radii, spacing, type } from '../theme';

type IslandCarouselCardProps = {
  name: string;
  mainTown: string;
  photo: ImageSourcePropType;
  onPress?: () => void;
};

export function IslandCarouselCard({ name, mainTown, photo, onPress }: IslandCarouselCardProps) {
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
        {typeof photo === 'object' && 'uri' in photo && photo.uri ? (
          <FadeImage uri={photo.uri} style={styles.photo} />
        ) : (
          <Image source={photo} style={styles.photo} resizeMode="cover" />
        )}
        <View>
          <Text style={styles.name}>{name}</Text>
          <Text style={styles.mainTown}>{mainTown}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export const ISLAND_CARD_WIDTH = 128;
const CARD_WIDTH = ISLAND_CARD_WIDTH;
const PHOTO_HEIGHT = 96;

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    gap: 2,
  },
  photo: {
    width: CARD_WIDTH,
    height: PHOTO_HEIGHT,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundElevated,
    marginBottom: spacing.xs,
  },
  name: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.footnote.size,
    lineHeight: type.footnote.lineHeight,
    color: colors.textPrimary,
  },
  mainTown: {
    fontFamily: fonts.body,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    color: colors.textMuted,
  },
});
