import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IslandRecord } from '../api/islands';
import { FLOATING_TAB_BAR_CLEARANCE } from '../components/BottomTabBar';
import { IslandGridCard } from '../features/islands/IslandGridCard';
import { useIslandsViewModel } from '../features/islands/useIslandsViewModel';
import { colors, fonts, spacing, type } from '../theme';

type IslandsTabScreenProps = {
  onOpenIsland: (island: IslandRecord) => void;
};

/** The "Islands" tab: every island, two per row; tapping one opens its places (IslandDetailScreen). */
export function IslandsTabScreen({ onOpenIsland }: IslandsTabScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { islands, error, isRefreshing, refresh } = useIslandsViewModel();

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      {islands === null && !error && (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      )}

      {islands === null && error && (
        <View style={styles.center}>
          <Text style={styles.message}>{t('islandsTab.error')}</Text>
          <Pressable onPress={refresh} style={styles.retry} accessibilityRole="button">
            <Text style={styles.retryLabel}>{t('islandsTab.retry')}</Text>
          </Pressable>
        </View>
      )}

      {islands !== null && (
        <FlatList
          data={islands}
          keyExtractor={(island) => String(island.id)}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: spacing.lg + FLOATING_TAB_BAR_CLEARANCE + insets.bottom },
          ]}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.accent} />}
          ListHeaderComponent={
            <View style={styles.header}>
              <Text style={styles.title} accessibilityRole="header">
                {t('islandsTab.title')}
              </Text>
              <Text style={styles.subtitle}>{t('islandsTab.subtitle')}</Text>
            </View>
          }
          ListEmptyComponent={<Text style={styles.message}>{t('islandsTab.empty')}</Text>}
          renderItem={({ item }) => <IslandGridCard island={item} onPress={() => onOpenIsland(item)} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  row: {
    gap: spacing.md,
  },
  header: {
    gap: spacing.xs,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: type.title1.size,
    lineHeight: type.title1.lineHeight,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textSecondary,
  },
  message: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retry: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  retryLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.accent,
  },
});
