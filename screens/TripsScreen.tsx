import { PlusIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { FLOATING_TAB_BAR_CLEARANCE } from '../components/BottomTabBar';
import { useAuth } from '../features/auth/useAuth';
import { CreateTripSheet } from '../features/trips/CreateTripSheet';
import { TripCard } from '../features/trips/TripCard';
import { useTripsViewModel } from '../features/trips/useTripsViewModel';
import { colors, fonts, radii, spacing, type } from '../theme';

type TripsScreenProps = {
  onOpenTrip: (id: number) => void;
};

/** The "Trip" tab: the user's itineraries (days + places). Itineraries are private, so it needs a logged-in user. */
export function TripsScreen({ onOpenTrip }: TripsScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isReady, user } = useAuth();
  const { trips, error, isRefreshing, refresh, create } = useTripsViewModel(Boolean(user));
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  async function handleCreate(title: string, days: number) {
    setIsCreating(true);
    setCreateError(null);
    const result = await create(title, days);
    setIsCreating(false);
    if (result.trip) {
      setIsCreateOpen(false);
      onOpenTrip(result.trip.id);
    } else {
      setCreateError(result.message ?? t('trips.createError'));
    }
  }

  function openCreate() {
    setCreateError(null);
    setIsCreateOpen(true);
  }

  const header = (
    <View style={styles.headerRow}>
      <View style={styles.headerText}>
        <Text style={styles.title} accessibilityRole="header">
          {t('trips.title')}
        </Text>
        <Text style={styles.subtitle}>{t('trips.subtitle')}</Text>
      </View>
      {user && (
        <Pressable onPress={openCreate} style={styles.addButton} accessibilityRole="button" accessibilityLabel={t('trips.new')}>
          <PlusIcon size={18} color={colors.background} weight="bold" />
        </Pressable>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      {!isReady && (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      )}

      {isReady && !user && (
        <View style={styles.content}>
          {header}
          <View style={styles.center}>
            <Text style={styles.message}>{t('trips.loginRequired')}</Text>
          </View>
        </View>
      )}

      {isReady && user && trips === null && !error && (
        <View style={styles.content}>
          {header}
          <View style={styles.center}>
            <ActivityIndicator color={colors.accent} />
          </View>
        </View>
      )}

      {isReady && user && trips === null && error && (
        <View style={styles.content}>
          {header}
          <View style={styles.center}>
            <Text style={styles.message}>{t('trips.error')}</Text>
            <Pressable onPress={refresh} style={styles.secondary} accessibilityRole="button">
              <Text style={styles.secondaryLabel}>{t('trips.retry')}</Text>
            </Pressable>
          </View>
        </View>
      )}

      {isReady && user && trips !== null && (
        <FlatList
          data={trips}
          keyExtractor={(trip) => String(trip.id)}
          contentContainerStyle={[styles.listContent, { paddingBottom: spacing.lg + FLOATING_TAB_BAR_CLEARANCE + insets.bottom }]}
          refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.accent} />}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.message}>{t('trips.empty')}</Text>
              <Pressable onPress={openCreate} style={styles.primary} accessibilityRole="button">
                <Text style={styles.primaryLabel}>{t('trips.createFirst')}</Text>
              </Pressable>
            </View>
          }
          renderItem={({ item }) => <TripCard trip={item} onPress={() => onOpenTrip(item.id)} />}
        />
      )}

      <CreateTripSheet
        visible={isCreateOpen}
        isCreating={isCreating}
        errorMessage={createError}
        onCreate={handleCreate}
        onClose={() => setIsCreateOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  headerText: { flex: 1, gap: spacing.xs },
  title: { fontFamily: fonts.display, fontSize: type.title1.size, lineHeight: type.title1.lineHeight, color: colors.textPrimary },
  subtitle: { fontFamily: fonts.body, fontSize: type.body.size, lineHeight: type.body.lineHeight, color: colors.textSecondary },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, paddingHorizontal: spacing.lg },
  listContent: { gap: spacing.md, paddingHorizontal: spacing.lg },
  empty: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xl },
  message: { fontFamily: fonts.body, fontSize: type.body.size, lineHeight: type.body.lineHeight, color: colors.textSecondary, textAlign: 'center' },
  primary: { minHeight: 48, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center', borderRadius: radii.full, backgroundColor: colors.accent },
  primaryLabel: { fontFamily: fonts.bodySemiBold, fontSize: type.body.size, color: colors.background },
  secondary: { minHeight: 44, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center', borderRadius: radii.full, borderWidth: 1, borderColor: colors.accent },
  secondaryLabel: { fontFamily: fonts.bodySemiBold, fontSize: type.body.size, color: colors.accent },
});
