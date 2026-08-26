import { ArrowLeftIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IslandRecord } from '../api/islands';
import { fetchPlacesByIsland, type PlaceDetail } from '../api/places';
import { ExperienceCard } from '../components/ExperienceCard';
import { colors, fonts, radii, spacing, type } from '../theme';

const FALLBACK_PHOTO = require('../assets/welcome.jpg');

type IslandDetailScreenProps = {
  island: IslandRecord;
  onBack: () => void;
  onOpenPlace: (id: number) => void;
};

const HERO_HEIGHT = 200;

export function IslandDetailScreen({ island, onBack, onOpenPlace }: IslandDetailScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [places, setPlaces] = useState<PlaceDetail[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchPlacesByIsland(island.name)
      .then((result) => {
        if (!cancelled) setPlaces(result);
      })
      .catch(() => {
        if (!cancelled) setError(t('islandDetail.error'));
      });

    return () => {
      cancelled = true;
    };
  }, [island.name, t]);

  return (
    <View style={styles.root}>
      <ScrollView bounces={false}>
        <View style={styles.heroWrap}>
          <Image
            source={island.photo_url ? { uri: island.photo_url } : FALLBACK_PHOTO}
            style={styles.hero}
            resizeMode="cover"
          />
          <Pressable
            onPress={onBack}
            style={[styles.backButton, { top: insets.top + spacing.sm }]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('islandDetail.back')}>
            <ArrowLeftIcon size={18} color={colors.textPrimary} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{island.name}</Text>
          <Text style={styles.mainTown}>{island.main_town}</Text>
          <Text style={styles.subtitle}>
            {places === null
              ? t('islandDetail.loading')
              : t('islandDetail.placesCount', { count: places.length })}
          </Text>

          {error && <Text style={styles.errorText}>{error}</Text>}

          {places === null && !error && (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.accent} />
            </View>
          )}

          {places && places.length === 0 && !error && (
            <Text style={styles.emptyText}>{t('islandDetail.empty')}</Text>
          )}

          {places && places.length > 0 && (
            <View style={styles.placesList}>
              {places.map((place) => (
                <ExperienceCard
                  key={place.id}
                  photoUrl={place.image_url}
                  island={place.island}
                  name={place.name}
                  category={place.category}
                  rating={place.rating}
                  entryPrice={place.entry_price}
                  onPress={() => onOpenPlace(place.id)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  heroWrap: {
    height: HERO_HEIGHT,
  },
  hero: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.backgroundElevated,
  },
  backButton: {
    position: 'absolute',
    left: spacing.lg,
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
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
  mainTown: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.textSecondary,
    marginTop: -spacing.sm,
  },
  subtitle: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    letterSpacing: 1,
    color: colors.neutral500,
    textTransform: 'uppercase',
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.danger,
  },
  loading: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.textMuted,
  },
  placesList: {
    gap: spacing.md,
  },
});
