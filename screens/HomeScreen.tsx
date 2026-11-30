import { HeartIcon, LifebuoyIcon, MagnifyingGlassIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchIslands, type IslandRecord } from '../api/islands';
import { useAuth } from '../auth/useAuth';
import type { TabKey } from '../components/BottomTabBar';
import { ExperienceCard } from '../components/ExperienceCard';
import { FeaturedPickCard } from '../components/FeaturedPickCard';
import { IslandCarouselCard } from '../components/IslandCarouselCard';
import { searchPlaceholder } from '../content/kriolu';
import { buildFeed, type FeedPlace } from '../lib/buildFeed';
import { colors, fonts, radii, spacing, type } from '../theme';
import type { OnboardingSelections } from '../types/onboarding';

const FALLBACK_PHOTO = require('../assets/welcome.jpg');

type HomeScreenProps = {
  selections: OnboardingSelections;
  onOpenPlace: (id: number) => void;
  onOpenIsland: (island: IslandRecord) => void;
  onOpenSearch: () => void;
  onOpenTab: (tab: TabKey) => void;
};

export function HomeScreen({ selections, onOpenPlace, onOpenIsland, onOpenSearch, onOpenTab }: HomeScreenProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [places, setPlaces] = useState<FeedPlace[] | null>(null);
  const [islands, setIslands] = useState<IslandRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([buildFeed(selections), fetchIslands()])
      .then(([feedResult, islandsResult]) => {
        if (cancelled) return;
        setPlaces(feedResult.places);
        setIslands(islandsResult.islands);
      })
      .catch(() => {
        if (!cancelled) setError(t('home.error'));
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const firstName = user?.name?.split(' ')[0] ?? '';

  const visibleIslands =
    islands === null
      ? null
      : selections.islands?.mode === 'specific' && selections.islands.islandIds.length > 0
        ? islands.filter(
            (island) => selections.islands?.mode === 'specific' && selections.islands.islandIds.includes(island.name)
          )
        : islands.filter((island) => island.featured);

  const headline =
    selections.islands?.mode === 'specific' && selections.islands.islandIds.length > 0
      ? t('home.headline.someIslands', { count: selections.islands.islandIds.length })
      : selections.islands?.mode === 'explore'
        ? t('home.headline.explore')
        : t('home.headline.generic');

  const isLoading = places === null || islands === null;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      {error && <Text style={styles.error}>{error}</Text>}

      {isLoading && !error && (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
        </View>
      )}

      {!isLoading && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.greeting}>{t('home.greeting', { name: firstName })}</Text>
              <Text style={styles.headline}>{headline}</Text>
            </View>
            <View style={styles.headerIcons}>
              <Pressable
                style={styles.iconButton}
                onPress={() => onOpenTab('trip')}
                accessibilityRole="button"
                accessibilityLabel={t('tabs.trip')}>
                <HeartIcon size={19} color={colors.neutral300} />
              </Pressable>
              <Pressable
                style={styles.iconButton}
                onPress={() => onOpenTab('guide')}
                accessibilityRole="button"
                accessibilityLabel={t('tabs.guide')}>
                <LifebuoyIcon size={19} color={colors.neutral300} />
              </Pressable>
            </View>
          </View>

          <Pressable style={styles.searchBar} onPress={onOpenSearch} accessibilityRole="search">
            <MagnifyingGlassIcon size={16} color={colors.neutral500} />
            <Text style={styles.searchPlaceholder}>{searchPlaceholder}</Text>
          </Pressable>

          {visibleIslands && visibleIslands.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{t('home.islandsSection.title')}</Text>
                <Pressable onPress={() => onOpenTab('islands')} accessibilityRole="button">
                  <Text style={styles.sectionLink}>{t('home.islandsSection.all', { count: 9 })}</Text>
                </Pressable>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.islandsScroll}
                contentContainerStyle={styles.islandsRow}>
                {visibleIslands.map((island) => (
                  <IslandCarouselCard
                    key={island.id}
                    name={island.name}
                    mainTown={island.main_town}
                    photo={island.photo_url ? { uri: island.photo_url } : FALLBACK_PHOTO}
                    onPress={() => onOpenIsland(island)}
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {places && places.length > 0 && (
            <FeaturedPickCard
              island={places[0].island}
              name={places[0].name}
              description={places[0].description}
              onPress={() => onOpenPlace(places[0].id)}
            />
          )}

          {places && places.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{t('home.picksSection.title')}</Text>
                <Text style={styles.sectionSubtitle}>{t('home.picksSection.subtitle')}</Text>
              </View>
              <View style={styles.picksList}>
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
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.danger,
    padding: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  greeting: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    letterSpacing: 1.5,
    color: colors.accent400,
    textTransform: 'uppercase',
  },
  headline: {
    fontFamily: fonts.display,
    fontSize: type.title2.size,
    lineHeight: type.title2.lineHeight,
    color: colors.textPrimary,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  searchPlaceholder: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.textMuted,
  },
  section: {
    gap: spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    letterSpacing: 1.4,
    color: colors.neutral500,
    textTransform: 'uppercase',
  },
  sectionSubtitle: {
    fontFamily: fonts.body,
    fontSize: type.eyebrow.size,
    color: colors.neutral600,
  },
  sectionLink: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.footnote.size,
    color: colors.accent,
  },
  islandsScroll: {
    // Bleeds past the screen's own edge padding so the row can scroll all
    // the way to true screen edges instead of stopping at the page margin
    // — otherwise the last card cuts off flush against it with no trailing
    // breathing room, reading as "glued" to the edge.
    marginHorizontal: -spacing.lg,
  },
  islandsRow: {
    gap: 11,
    paddingHorizontal: spacing.lg,
  },
  picksList: {
    gap: spacing.md,
  },
});
