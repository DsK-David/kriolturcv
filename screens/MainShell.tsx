import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Guide } from '../api/guides';
import type { IslandRecord } from '../api/islands';
import { BottomTabBar, type TabKey } from '../components/BottomTabBar';
import { colors } from '../theme';
import type { OnboardingSelections } from '../types/onboarding';
import { GuideDetailScreen } from './GuideDetailScreen';
import { GuideListScreen } from './GuideListScreen';
import { HomeScreen } from './HomeScreen';
import { IslandDetailScreen } from './IslandDetailScreen';
import { IslandListScreen } from './IslandListScreen';
import { MapScreen } from './MapScreen';
import { PlaceDetailScreen } from './PlaceDetailScreen';
import { SearchScreen } from './SearchScreen';
import { TripScreen } from './TripScreen';

type MainShellProps = {
  selections: OnboardingSelections;
};

type DetailRoute =
  | { type: 'place'; id: number }
  | { type: 'island'; island: IslandRecord }
  | { type: 'guide'; guide: Guide }
  | { type: 'search' };

export function MainShell({ selections }: MainShellProps) {
  const [activeTab, setActiveTab] = useState<TabKey>('discover');
  // A stack, so "back" returns to the screen you came from.
  const [stack, setStack] = useState<DetailRoute[]>([]);
  const [mapFocus, setMapFocus] = useState<{ placeId: number; at: number } | null>(null);
  const [savedVersion, setSavedVersion] = useState(0);
  const detail = stack[stack.length - 1];

  const push = (route: DetailRoute) => setStack((current) => [...current, route]);
  const openPlace = (id: number) => push({ type: 'place', id });

  function goBack() {
    setStack((current) => current.slice(0, -1));
    setSavedVersion((current) => current + 1);
  }

  function changeTab(tab: TabKey) {
    setMapFocus(null);
    setActiveTab(tab);
  }

  function showOnMap(placeId: number) {
    setStack([]);
    setMapFocus({ placeId, at: Date.now() });
    setActiveTab('map');
  }

  function renderDetail(route: DetailRoute) {
    switch (route.type) {
      case 'place':
        return <PlaceDetailScreen key={route.id} placeId={route.id} onBack={goBack} onShowOnMap={showOnMap} />;
      case 'island':
        return <IslandDetailScreen island={route.island} onBack={goBack} onOpenPlace={openPlace} />;
      case 'guide':
        return <GuideDetailScreen guide={route.guide} onBack={goBack} />;
      case 'search':
        return <SearchScreen onBack={goBack} onOpenPlace={openPlace} />;
    }
  }

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        {activeTab === 'discover' && (
          <HomeScreen
            selections={selections}
            onOpenPlace={openPlace}
            onOpenIsland={(island) => push({ type: 'island', island })}
            onOpenSearch={() => push({ type: 'search' })}
            onOpenTab={changeTab}
          />
        )}
        {activeTab === 'islands' && <IslandListScreen onOpenIsland={(island) => push({ type: 'island', island })} />}
        {activeTab === 'map' && <MapScreen focus={mapFocus} onOpenPlace={openPlace} />}
        {activeTab === 'trip' && (
          <TripScreen version={savedVersion} onOpenPlace={openPlace} onExplore={() => changeTab('map')} />
        )}
        {activeTab === 'guide' && <GuideListScreen onOpenGuide={(guide) => push({ type: 'guide', guide })} />}
      </View>
      <BottomTabBar activeTab={activeTab} onTabChange={changeTab} />
      {/* Details sit on top of the tabs, which stay mounted (the map keeps its position). */}
      {detail && <View style={styles.overlay}>{renderDetail(detail)}</View>}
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
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.background,
  },
});
