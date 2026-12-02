import { CaretLeftIcon, CheckIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { ApiError } from '../../api/client';
import { colors, fonts, radii, spacing, type } from '../../theme';
import { addStop, fetchTrip, fetchTrips } from './trips.api';
import type { TripDetail, TripSummary } from './trips.types';

type AddToTripSheetProps = {
  visible: boolean;
  placeId: number;
  /** Called after the place was added, with the trip title and the day number. */
  onAdded: (tripTitle: string, dayNumber: number) => void;
  onClose: () => void;
};

/** From a place's page: pick one of my itineraries, then a day, and the place is added there. */
export function AddToTripSheet({ visible, placeId, onAdded, onClose }: AddToTripSheetProps) {
  const { t } = useTranslation();
  const [trips, setTrips] = useState<TripSummary[] | null>(null);
  const [selected, setSelected] = useState<TripDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setTrips(null);
    setSelected(null);
    setError(null);
    fetchTrips()
      .then((result) => setTrips(result.trips))
      .catch(() => setError(t('trips.error')));
  }, [visible, t]);

  async function chooseTrip(trip: TripSummary) {
    setLoading(true);
    setError(null);
    try {
      setSelected(await fetchTrip(trip.id));
    } catch {
      setError(t('trips.detailError'));
    } finally {
      setLoading(false);
    }
  }

  async function chooseDay(dayId: number, dayNumber: number) {
    if (!selected) return;
    setLoading(true);
    setError(null);
    try {
      await addStop(selected.id, dayId, placeId);
      onAdded(selected.title, dayNumber);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : t('trips.genericError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('trips.cancel')} />
      <View style={styles.sheetWrap} pointerEvents="box-none">
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.titleRow}>
            {selected && (
              <Pressable onPress={() => setSelected(null)} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('trips.back')}>
                <CaretLeftIcon size={18} color={colors.textPrimary} />
              </Pressable>
            )}
            <Text style={styles.title} numberOfLines={1}>
              {selected ? selected.title : t('trips.addToTrip')}
            </Text>
          </View>

          {error && <Text style={styles.error}>{error}</Text>}
          {(loading || (trips === null && !error)) && <ActivityIndicator color={colors.accent} />}

          {!selected && trips !== null && trips.length === 0 && <Text style={styles.hint}>{t('trips.noTripsYet')}</Text>}

          {!selected && trips !== null && (
            <FlatList
              data={trips}
              keyExtractor={(trip) => String(trip.id)}
              style={styles.list}
              renderItem={({ item }) => (
                <Pressable onPress={() => chooseTrip(item)} style={styles.row} accessibilityRole="button">
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.rowMeta}>{t('trips.daysCount', { count: item.dayCount })}</Text>
                </Pressable>
              )}
            />
          )}

          {selected && (
            <FlatList
              data={selected.days}
              keyExtractor={(day) => String(day.id)}
              style={styles.list}
              renderItem={({ item }) => {
                const already = item.stops.some((stop) => stop.place.id === placeId);
                return (
                  <Pressable
                    onPress={() => !already && chooseDay(item.id, item.dayNumber)}
                    disabled={already || loading}
                    style={[styles.row, already && styles.rowDisabled]}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: already }}>
                    <Text style={styles.rowTitle}>{t('trips.day', { number: item.dayNumber })}</Text>
                    <Text style={styles.rowMeta}>{t('trips.placesCount', { count: item.stops.length })}</Text>
                    {already && <CheckIcon size={16} color={colors.accent} />}
                  </Pressable>
                );
              }}
            />
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.55)' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '70%',
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    backgroundColor: colors.backgroundElevated,
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: radii.full, backgroundColor: colors.border },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  title: { flexShrink: 1, fontFamily: fonts.bodySemiBold, fontSize: type.subtitle.size, color: colors.textPrimary, textAlign: 'center' },
  error: { fontFamily: fonts.bodyMedium, fontSize: type.footnote.size, color: colors.danger, textAlign: 'center' },
  hint: { fontFamily: fonts.body, fontSize: type.body.size, color: colors.textSecondary, textAlign: 'center' },
  list: { flexGrow: 0 },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.background,
  },
  rowDisabled: { opacity: 0.5 },
  rowTitle: { flex: 1, fontFamily: fonts.bodySemiBold, fontSize: type.body.size, color: colors.textPrimary },
  rowMeta: { fontFamily: fonts.body, fontSize: type.footnote.size, color: colors.textSecondary },
});
