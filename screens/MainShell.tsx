import { CompassIcon, LifebuoyIcon, MapTrifoldIcon, PathIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { BottomTabBar, type TabKey } from '../components/BottomTabBar';
import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { colors } from '../theme';
import type { OnboardingSelections } from '../types/onboarding';
import { HomeScreen } from './HomeScreen';

type MainShellProps = {
  selections: OnboardingSelections;
};

export function MainShell({ selections }: MainShellProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabKey>('discover');

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        {activeTab === 'discover' && <HomeScreen selections={selections} />}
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
