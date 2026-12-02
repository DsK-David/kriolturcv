import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, SlideInRight, SlideOutRight } from 'react-native-reanimated';

import type { IslandRecord } from '../api/islands';
import { BottomTabBar, type TabKey } from '../components/BottomTabBar';
import { colors } from '../theme';
import type { OnboardingSelections } from '../types/onboarding';
import { GuideDetailScreen } from './GuideDetailScreen';
import { GuidesScreen } from './GuidesScreen';
import { HomeScreen } from './HomeScreen';
import { IslandDetailScreen } from './IslandDetailScreen';
import { IslandsTabScreen } from './IslandsTabScreen';
import { LikedPlacesScreen } from './LikedPlacesScreen';
import { MapScreen } from './MapScreen';
import { PlaceDetailScreen } from './PlaceDetailScreen';
import { SearchScreen } from './SearchScreen';
import { TripDetailScreen } from './TripDetailScreen';
import { TripsScreen } from './TripsScreen';

type MainShellProps = {
  selections: OnboardingSelections;
};

type DetailRoute =
  | { type: 'place'; id: number }
  | { type: 'island'; island: IslandRecord }
  | { type: 'guide'; id: number }
  | { type: 'trip'; id: number }
  | { type: 'search' }
  | { type: 'likes' };

// Signature easing already established by AuthScreenLayout.tsx / LanguageOptionCard.tsx — reused here
// instead of inventing a second motion language for the app.
const ENTER_EASE = Easing.bezier(0.4, 0, 0.2, 1);
const EXIT_EASE = Easing.bezier(0.4, 0, 1, 1);

export function MainShell({ selections }: MainShellProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabKey>('discover');
  // A stack, not a single value — opening a place from inside the island
  // screen must push on top of it, not replace it, so back returns to the
  // island list instead of jumping all the way to Home.
  const [detailStack, setDetailStack] = useState<DetailRoute[]>([]);
  const detailRoute = detailStack[detailStack.length - 1] ?? null;

  function pushDetail(route: DetailRoute) {
    setDetailStack((stack) => [...stack, route]);
  }

  function popDetail() {
    setDetailStack((stack) => stack.slice(0, -1));
  }

  function renderDetail() {
    if (detailRoute?.type === 'place') {
      return <PlaceDetailScreen placeId={detailRoute.id} onBack={popDetail} />;
    }
    if (detailRoute?.type === 'island') {
      return (
        <IslandDetailScreen
          island={detailRoute.island}
          onBack={popDetail}
          onOpenPlace={(id) => pushDetail({ type: 'place', id })}
        />
      );
    }
    if (detailRoute?.type === 'guide') {
      return <GuideDetailScreen guideId={detailRoute.id} onBack={popDetail} />;
    }
    if (detailRoute?.type === 'trip') {
      return (
        <TripDetailScreen
          tripId={detailRoute.id}
          onBack={popDetail}
          onOpenPlace={(id) => pushDetail({ type: 'place', id })}
        />
      );
    }
    if (detailRoute?.type === 'search') {
      return <SearchScreen onBack={popDetail} onOpenPlace={(id) => pushDetail({ type: 'place', id })} />;
    }
    if (detailRoute?.type === 'likes') {
      return <LikedPlacesScreen onBack={popDetail} onOpenPlace={(id) => pushDetail({ type: 'place', id })} />;
    }
    return null;
  }

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        {activeTab === 'discover' && (
          <Animated.View style={styles.tabContent} entering={FadeIn.duration(200)}>
            <HomeScreen
              selections={selections}
              onOpenPlace={(id) => pushDetail({ type: 'place', id })}
              onOpenIsland={(island) => pushDetail({ type: 'island', island })}
              onOpenSearch={() => pushDetail({ type: 'search' })}
              onOpenLikes={() => pushDetail({ type: 'likes' })}
            />
          </Animated.View>
        )}
        {activeTab === 'islands' && (
          <Animated.View style={styles.tabContent} entering={FadeIn.duration(200)}>
            <IslandsTabScreen onOpenIsland={(island) => pushDetail({ type: 'island', island })} />
          </Animated.View>
        )}
        {activeTab === 'map' && (
          <Animated.View style={styles.tabContent} entering={FadeIn.duration(200)}>
            <MapScreen onOpenPlace={(id) => pushDetail({ type: 'place', id })} />
          </Animated.View>
        )}
        {activeTab === 'trip' && (
          <Animated.View style={styles.tabContent} entering={FadeIn.duration(200)}>
            <TripsScreen onOpenTrip={(id) => pushDetail({ type: 'trip', id })} />
          </Animated.View>
        )}
        {activeTab === 'guide' && (
          <Animated.View style={styles.tabContent} entering={FadeIn.duration(200)}>
            <GuidesScreen onOpenGuide={(id) => pushDetail({ type: 'guide', id })} />
          </Animated.View>
        )}
      </View>
      <BottomTabBar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Overlaid, not swapped in place of the tree above — swapping would
          unmount HomeScreen on every detail visit, forcing its feed to
          refetch (and re-shuffle) on every back navigation. */}
      {detailRoute && (
        <Animated.View
          style={styles.detailOverlay}
          entering={SlideInRight.duration(340).easing(ENTER_EASE)}
          exiting={SlideOutRight.duration(240).easing(EXIT_EASE)}>
          {/* Keyed by stack depth so a push/pop *within* the stack (e.g.
              island -> place) also transitions, not just the initial
              Home <-> overlay boundary handled by the wrapper above. */}
          <Animated.View
            key={detailStack.length}
            style={styles.tabContent}
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}>
            {renderDetail()}
          </Animated.View>
        </Animated.View>
      )}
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
  },
  tabContent: {
    flex: 1,
  },
  detailOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background,
  },
});
