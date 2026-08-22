import { Image, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';

import { colors, fonts, radii, spacing } from '../theme';

type IslandCarouselCardProps = {
  name: string;
  mainTown: string;
  photo: ImageSourcePropType;
};

export function IslandCarouselCard({ name, mainTown, photo }: IslandCarouselCardProps) {
  return (
    <View style={styles.card}>
      <Image source={photo} style={styles.photo} resizeMode="cover" />
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.mainTown}>{mainTown}</Text>
    </View>
  );
}

const CARD_WIDTH = 128;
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
    fontSize: 14,
    color: colors.textPrimary,
  },
  mainTown: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textMuted,
  },
});
