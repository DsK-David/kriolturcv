import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HeroBackground } from '../components/HeroBackground';
import { IslandOptionCard } from '../components/IslandOptionCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { ProgressDots } from '../components/ProgressDots';
import { FEATURED_ISLANDS, findNearestIsland } from '../data/islands';
import { colors, fonts, spacing } from '../theme';
import type { IslandSelection } from '../types/onboarding';

const HERO_IMAGE = require('../assets/welcome.jpg');
const HERO_HEIGHT = 260;

type IslandsScreenProps = {
  onContinue: (selection: IslandSelection) => void;
  onSkip: () => void;
};

export function IslandsScreen({ onContinue, onSkip }: IslandsScreenProps) {
  const { t } = useTranslation();
  const [selectedIslands, setSelectedIslands] = useState<Set<string>>(new Set());
  const [isExploreSelected, setIsExploreSelected] = useState(false);
  const hasAppliedGeoDefault = useRef(false);

  useEffect(() => {
    (async () => {
      if (hasAppliedGeoDefault.current) return;
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return;

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Low,
        });
        if (hasAppliedGeoDefault.current) return;

        const nearest = findNearestIsland(position.coords.latitude, position.coords.longitude);
        if (nearest) {
          setSelectedIslands(new Set([nearest.id]));
        }
      } catch {
        // No location, no permission, or timed out — no pre-selection, no big deal.
      } finally {
        hasAppliedGeoDefault.current = true;
      }
    })();
  }, []);

  function toggleIsland(islandId: string) {
    setIsExploreSelected(false);
    setSelectedIslands((current) => {
      const next = new Set(current);
      if (next.has(islandId)) {
        next.delete(islandId);
      } else {
        next.add(islandId);
      }
      return next;
    });
  }

  function selectExplore() {
    setSelectedIslands(new Set());
    setIsExploreSelected((current) => !current);
  }

  function handleContinue() {
    if (isExploreSelected) {
      onContinue({ mode: 'explore' });
    } else {
      onContinue({ mode: 'specific', islandIds: Array.from(selectedIslands) });
    }
  }

  return (
    <View style={styles.root}>
      <HeroBackground height={HERO_HEIGHT} sources={[HERO_IMAGE]} />
      <SafeAreaView style={styles.content} edges={['bottom', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.spacer} />

          <ProgressDots total={3} activeIndex={1} />

          <View style={styles.copy}>
            <Text style={styles.step}>{t('islands.step')}</Text>
            <Text style={styles.title}>{t('islands.title')}</Text>
            <Text style={styles.subtitle}>{t('islands.subtitle')}</Text>
          </View>

          <View style={styles.grid}>
            {FEATURED_ISLANDS.map((island) => (
              <View key={island.id} style={styles.gridItem}>
                <IslandOptionCard
                  name={island.id}
                  subtitle={island.mainTown}
                  selected={selectedIslands.has(island.id)}
                  onPress={() => toggleIsland(island.id)}
                />
              </View>
            ))}
          </View>

          <IslandOptionCard
            name={t('islands.exploreName')}
            subtitle={t('islands.exploreSubtitle')}
            selected={isExploreSelected}
            onPress={selectExplore}
            fullWidth
          />
        </ScrollView>

        <View style={styles.actions}>
          <PrimaryButton label={t('islands.continue')} onPress={handleContinue} />
          <Pressable onPress={onSkip} accessibilityRole="button">
            <Text style={styles.skip}>{t('islands.skip')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.lg,
  },
  spacer: {
    height: HERO_HEIGHT * 0.55,
  },
  copy: {
    marginTop: spacing.xl,
    gap: spacing.xs,
  },
  step: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: colors.accent400,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 25,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 14.5,
    lineHeight: 21,
    color: colors.neutral400,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  gridItem: {
    width: '48%',
  },
  actions: {
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  skip: {
    fontFamily: fonts.body,
    textAlign: 'center',
    fontSize: 12.5,
    color: colors.neutral500,
  },
});
