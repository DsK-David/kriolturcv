import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { FLOATING_TAB_BAR_CLEARANCE } from '../components/BottomTabBar';
import { GuideCard } from '../features/guides/GuideCard';
import { GUIDE_ISLANDS } from '../features/guides/guides.types';
import { useGuidesViewModel } from '../features/guides/useGuidesViewModel';
import { colors, fonts, radii, spacing, type } from '../theme';

type GuidesScreenProps = {
  onOpenGuide: (id: number) => void;
};

function FilterChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
      accessibilityRole="button"
      accessibilityState={{ selected }}>
      <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

/** The "Guide" tab: local guides (GET /guides), filterable by island and by "verified only". */
export function GuidesScreen({ onOpenGuide }: GuidesScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { guides, error, island, setIsland, verifiedOnly, setVerifiedOnly, isRefreshing, refresh } = useGuidesViewModel();

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">
          {t('guides.title')}
        </Text>
        <Text style={styles.subtitle}>{t('guides.subtitle')}</Text>
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <FilterChip label={t('guides.verifiedOnly')} selected={verifiedOnly} onPress={() => setVerifiedOnly(!verifiedOnly)} />
          <FilterChip label={t('guides.allIslands')} selected={island === null} onPress={() => setIsland(null)} />
          {GUIDE_ISLANDS.map((name) => (
            <FilterChip key={name} label={name} selected={island === name} onPress={() => setIsland(island === name ? null : name)} />
          ))}
        </ScrollView>
      </View>

      {guides === null && !error && (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      )}

      {error && (
        <View style={styles.center}>
          <Text style={styles.message}>{t('guides.error')}</Text>
          <Pressable onPress={refresh} style={styles.retry} accessibilityRole="button">
            <Text style={styles.retryLabel}>{t('guides.retry')}</Text>
          </Pressable>
        </View>
      )}

      {guides !== null && !error && (
        <FlatList
          data={guides}
          keyExtractor={(guide) => String(guide.id)}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: spacing.lg + FLOATING_TAB_BAR_CLEARANCE + insets.bottom },
          ]}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.accent} />}
          ListEmptyComponent={<Text style={[styles.message, styles.empty]}>{t('guides.empty')}</Text>}
          renderItem={({ item }) => <GuideCard guide={item} onPress={() => onOpenGuide(item.id)} />}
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
  header: {
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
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
  chips: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  chip: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  chipSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  chipLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.textSecondary,
  },
  chipLabelSelected: {
    color: colors.textPrimary,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  listContent: {
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  message: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  empty: {
    paddingTop: spacing.xl,
  },
  retry: {
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  retryLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.accent,
  },
});
