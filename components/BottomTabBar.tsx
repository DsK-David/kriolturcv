import {
  CompassIcon,
  HouseIcon,
  LifebuoyIcon,
  MapTrifoldIcon,
  PathIcon,
  type Icon,
} from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, spacing, type } from '../theme';

export type TabKey = 'discover' | 'islands' | 'map' | 'trip' | 'guide';

const TABS: { key: TabKey; icon: Icon; labelKey: string }[] = [
  { key: 'discover', icon: HouseIcon, labelKey: 'tabs.discover' },
  { key: 'islands', icon: CompassIcon, labelKey: 'tabs.islands' },
  { key: 'map', icon: MapTrifoldIcon, labelKey: 'tabs.map' },
  { key: 'trip', icon: PathIcon, labelKey: 'tabs.trip' },
  { key: 'guide', icon: LifebuoyIcon, labelKey: 'tabs.guide' },
];

type BottomTabBarProps = {
  activeTab: TabKey;
  onTabChange: (tab: TabKey) => void;
};

export function BottomTabBar({ activeTab, onTabChange }: BottomTabBarProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {TABS.map((tab) => {
        const isActive = tab.key === activeTab;
        const color = isActive ? colors.accent : colors.neutral500;
        const TabIcon = tab.icon;
        return (
          <Pressable
            key={tab.key}
            style={styles.tab}
            onPress={() => onTabChange(tab.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}>
            <TabIcon size={21} weight={isActive ? 'fill' : 'regular'} color={color} />
            <Text style={[styles.label, { color: isActive ? colors.accent300 : colors.neutral600 }]}>
              {t(tab.labelKey)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
    paddingTop: spacing.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
  },
});
