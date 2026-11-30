import { useTranslation } from 'react-i18next';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchIslands, type IslandRecord } from '../api/islands';
import { fetchAllPlaces } from '../api/places';
import { ScreenState } from '../components/ScreenState';
import { useRemote } from '../hooks/useRemote';
import { colors, fonts, radii, spacing, type } from '../theme';

const FALLBACK_PHOTO = require('../assets/welcome.jpg');

async function loadIslands() {
  const [{ islands }, places] = await Promise.all([fetchIslands(), fetchAllPlaces()]);
  return islands.map((island) => ({
    island,
    placesCount: places.filter((place) => place.island === island.name).length,
  }));
}

type IslandListScreenProps = {
  onOpenIsland: (island: IslandRecord) => void;
};

export function IslandListScreen({ onOpenIsland }: IslandListScreenProps) {
  const { t } = useTranslation();
  const { data, hasError, retry } = useRemote(loadIslands);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('islandList.title')}</Text>

        {!data && <ScreenState hasError={hasError} onRetry={retry} />}

        {data?.map(({ island, placesCount }) => (
          <Pressable
            key={island.id}
            onPress={() => onOpenIsland(island)}
            style={styles.card}
            accessibilityRole="button"
            accessibilityLabel={island.name}>
            <Image source={island.photo_url ? { uri: island.photo_url } : FALLBACK_PHOTO} style={styles.photo} />
            <View style={styles.body}>
              <Text style={styles.name}>{island.name}</Text>
              <Text style={styles.meta}>
                {island.main_town} · {t('islandDetail.placesCount', { count: placesCount })}
              </Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: type.title1.size,
    lineHeight: type.title1.lineHeight,
    color: colors.textPrimary,
  },
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: 140,
    backgroundColor: colors.backgroundElevated,
  },
  body: {
    padding: spacing.md,
    gap: 2,
  },
  name: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.subtitle.size,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: type.footnote.size,
    color: colors.textSecondary,
  },
});
