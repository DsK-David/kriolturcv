import { HeartIcon, LifebuoyIcon, MagnifyingGlassIcon } from 'phosphor-react-native';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { fetchIslands, type IslandRecord } from '../api/islands';
import { useAuth } from '../features/auth/useAuth';
import { FLOATING_TAB_BAR_CLEARANCE } from '../components/BottomTabBar';
import { FeaturedPickCard } from '../components/FeaturedPickCard';
import { ISLAND_CARD_WIDTH, IslandCarouselCard } from '../components/IslandCarouselCard';
import { searchPlaceholder } from '../content/kriolu';
import { useFeedViewModel } from '../features/feed/useFeedViewModel';
import { ExperienceCard } from '../features/places/ExperienceCard';
import { optimizedImageUrl } from '../lib/imageUrl';
import { colors, fonts, radii, spacing, type } from '../theme';
import type { OnboardingSelections } from '../types/onboarding';

const FALLBACK_PHOTO = require('../assets/welcome.jpg');

type HomeScreenProps = {
  selections: OnboardingSelections;
  onOpenPlace: (id: number) => void;
  onOpenIsland: (island: IslandRecord) => void;
  onOpenSearch: () => void;
  onOpenLikes: () => void;
};

export function HomeScreen({ selections, onOpenPlace, onOpenIsland, onOpenSearch, onOpenLikes }: HomeScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { places, error: feedError, refresh: refreshFeed } = useFeedViewModel(selections);
  const [islands, setIslands] = useState<IslandRecord[] | null>(null);
  const [islandsError, setIslandsError] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Islands isn't migrated yet (out of scope for the Places+Feed phase), so
  // HomeScreen orchestrates its own fetch alongside the feed view model —
  // the strangler-pattern seam between what's migrated and what isn't.
  const loadIslands = useCallback(() => {
    return fetchIslands()
      .then((result) => {
        setIslands(result.islands);
        setIslandsError(false);
      })
      .catch(() => setIslandsError(true));
  }, []);

  useEffect(() => {
    loadIslands();
  }, [loadIslands]);

  function handleRefresh() {
    setIsRefreshing(true);
    Promise.all([refreshFeed(), loadIslands()]).finally(() => setIsRefreshing(false));
  }

  function handleComingSoon() {
    Alert.alert(t('auth.comingSoon'));
  }

  const error = feedError || islandsError;
  const firstName = user?.name?.split(' ')[0] ?? '';

  const visibleIslands =
    islands === null
      ? null
      : selections.islands?.mode === 'specific' && selections.islands.islandIds.length > 0
        ? islands.filter(
            (island) => selections.islands?.mode === 'specific' && selections.islands.islandIds.includes(island.name)
          )
        : islands;

  const headline =
    selections.islands?.mode === 'specific' && selections.islands.islandIds.length > 0
      ? t('home.headline.someIslands', { count: selections.islands.islandIds.length })
      : selections.islands?.mode === 'explore'
        ? t('home.headline.explore')
        : t('home.headline.generic');

  const isLoading = places === null || islands === null;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      {error && <Text style={styles.error}>{t('home.error')}</Text>}

      {isLoading && !error && (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
        </View>
      )}

      {!isLoading && (
        <Animated.View style={styles.loadedContent} entering={FadeIn.duration(220)}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: spacing.lg + FLOATING_TAB_BAR_CLEARANCE + insets.bottom },
          ]}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.accent} />
          }>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.greeting}>{t('home.greeting', { name: firstName })}</Text>
              <Text style={styles.headline}>{headline}</Text>
            </View>
            <View style={styles.headerIcons}>
              <Pressable style={styles.iconButton} onPress={onOpenLikes} accessibilityRole="button">
                <HeartIcon size={19} color={colors.neutral300} />
              </Pressable>
              <Pressable style={styles.iconButton} onPress={handleComingSoon} accessibilityRole="button">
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
                <Pressable onPress={handleComingSoon} accessibilityRole="button">
                  <Text style={styles.sectionLink}>{t('home.islandsSection.all', { count: islands?.length ?? 0 })}</Text>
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
                    photo={
                      island.photo_url
                        ? { uri: optimizedImageUrl(island.photo_url, ISLAND_CARD_WIDTH) }
                        : FALLBACK_PHOTO
                    }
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
        </Animated.View>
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
  loadedContent: {
    flex: 1,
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
