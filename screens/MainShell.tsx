import { CompassIcon, LifebuoyIcon, MapTrifoldIcon, PathIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { IslandRecord } from '../api/islands';
import { BottomTabBar, type TabKey } from '../components/BottomTabBar';
import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { colors } from '../theme';
import type { OnboardingSelections } from '../types/onboarding';
import { HomeScreen } from './HomeScreen';
import { IslandDetailScreen } from './IslandDetailScreen';
import { PlaceDetailScreen } from './PlaceDetailScreen';
import { SearchScreen } from './SearchScreen';

type MainShellProps = {
  selections: OnboardingSelections;
};

type DetailRoute = { type: 'place'; id: number } | { type: 'island'; island: IslandRecord } | { type: 'search' } | null;

export function MainShell({ selections }: MainShellProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabKey>('discover');
  const [detailRoute, setDetailRoute] = useState<DetailRoute>(null);

  function closeDetail() {
    setDetailRoute(null);
  }

  function renderDetail() {
    if (detailRoute?.type === 'place') {
      return <PlaceDetailScreen placeId={detailRoute.id} onBack={closeDetail} />;
    }
    if (detailRoute?.type === 'island') {
      return (
        <IslandDetailScreen
          island={detailRoute.island}
          onBack={closeDetail}
          onOpenPlace={(id) => setDetailRoute({ type: 'place', id })}
        />
      );
    }
    if (detailRoute?.type === 'search') {
      return (
        <SearchScreen onBack={closeDetail} onOpenPlace={(id) => setDetailRoute({ type: 'place', id })} />
      );
    }
    return null;
  }

  if (detailRoute) {
    return <View style={styles.root}>{renderDetail()}</View>;
  }

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        {activeTab === 'discover' && (
          <HomeScreen
            selections={selections}
            onOpenPlace={(id) => setDetailRoute({ type: 'place', id })}
            onOpenIsland={(island) => setDetailRoute({ type: 'island', island })}
            onOpenSearch={() => setDetailRoute({ type: 'search' })}
          />
        )}
        {activeTab === 'islands' && <PlaceholderScreen icon={CompassIcon} title={t('tabs.islands')} />}
        {activeTab === 'map' && <PlaceholderScreen icon={MapTrifoldIcon} title={t('tabs.map')} />}
        {activeTab === 'trip' && <PlaceholderScreen icon={PathIcon} title={t('tabs.trip')} />}
        {activeTab === 'guide' && <PlaceholderScreen icon={LifebuoyIcon} title={t('tabs.guide')} />}
      </View>
      <BottomTabBar activeTab={activeTab} onTabChange={setActiveTab} />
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
});
