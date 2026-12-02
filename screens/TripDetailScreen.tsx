import { ArrowLeftIcon, CaretDownIcon, CaretUpIcon, PencilSimpleIcon, PlusIcon, TrashIcon, XIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeImage } from '../components/FadeImage';
import { Toast } from '../components/Toast';
import { PlacePickerSheet } from '../features/trips/PlacePickerSheet';
import { TextPromptSheet } from '../features/trips/TextPromptSheet';
import { formatTripDate, tripDayDate } from '../features/trips/formatTripDate';
import { MAX_DAYS_PER_TRIP } from '../features/trips/trips.types';
import { type MutationResult, useTripViewModel } from '../features/trips/useTripViewModel';
import { optimizedImageUrl } from '../lib/imageUrl';
import { colors, fonts, radii, spacing, type } from '../theme';

const THUMB = 52;

type TripDetailScreenProps = {
  tripId: number;
  onBack: () => void;
  onOpenPlace: (id: number) => void;
};

/** One itinerary: days, each with an ordered list of places. Every edit goes to the server and the screen shows what it answers. */
export function TripDetailScreen({ tripId, onBack, onOpenPlace }: TripDetailScreenProps) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const { trip, error, isBusy, rename, addDay, removeDay, addStop, removeStop, moveStop, deleteTrip } = useTripViewModel(tripId);
  const [pickerDayId, setPickerDayId] = useState<number | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function report(result: MutationResult) {
    if (result.ok) return;
    setToast(null);
    Alert.alert(t('trips.errorTitle'), result.message ?? t('trips.genericError'));
  }

  async function handlePick(placeId: number) {
    const dayId = pickerDayId;
    if (dayId === null) return;
    const result = await addStop(dayId, placeId);
    if (result.ok) setToast(t('trips.placeAdded'));
    else report(result);
  }

  function confirmRemoveDay(dayId: number, dayNumber: number) {
    Alert.alert(t('trips.removeDayTitle', { day: dayNumber }), t('trips.removeDayMessage'), [
      { text: t('trips.cancel'), style: 'cancel' },
      { text: t('trips.remove'), style: 'destructive', onPress: async () => report(await removeDay(dayId)) },
    ]);
  }

  function confirmDeleteTrip() {
    Alert.alert(t('trips.deleteTitle'), t('trips.deleteMessage'), [
      { text: t('trips.cancel'), style: 'cancel' },
      {
        text: t('trips.delete'),
        style: 'destructive',
        onPress: async () => {
          if (await deleteTrip()) onBack();
          else Alert.alert(t('trips.errorTitle'), t('trips.genericError'));
        },
      },
    ]);
  }

  const pickerDay = trip?.days.find((day) => day.id === pickerDayId);

  return (
    <View style={styles.root}>
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable onPress={onBack} style={styles.iconButton} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('trips.back')}>
          <ArrowLeftIcon size={18} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.topBarSpacer} />
        {isBusy && <ActivityIndicator size="small" color={colors.accent} />}
        {trip && (
          <>
            <Pressable onPress={() => setIsRenaming(true)} style={styles.iconButton} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('trips.rename')}>
              <PencilSimpleIcon size={18} color={colors.textPrimary} />
            </Pressable>
            <Pressable onPress={confirmDeleteTrip} style={styles.iconButton} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('trips.delete')}>
              <TrashIcon size={18} color={colors.danger} />
            </Pressable>
          </>
        )}
      </View>

      {!trip && !error && (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      )}
      {error && (
        <View style={styles.center}>
          <Text style={styles.message}>{t('trips.detailError')}</Text>
        </View>
      )}

      {trip && (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]}>
          <Text style={styles.title}>{trip.title}</Text>

          {trip.days.map((day) => {
            const date = tripDayDate(trip.startDate, day.dayNumber);
            return (
              <View key={day.id} style={styles.dayCard}>
                <View style={styles.dayHeader}>
                  <View style={styles.dayHeaderText}>
                    <Text style={styles.dayTitle}>{t('trips.day', { number: day.dayNumber })}</Text>
                    {date && <Text style={styles.dayDate}>{formatTripDate(date, i18n.language)}</Text>}
                  </View>
                  {trip.days.length > 1 && (
                    <Pressable
                      onPress={() => confirmRemoveDay(day.id, day.dayNumber)}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={t('trips.removeDayTitle', { day: day.dayNumber })}>
                      <XIcon size={16} color={colors.neutral500} />
                    </Pressable>
                  )}
                </View>

                {day.stops.length === 0 && <Text style={styles.emptyDay}>{t('trips.emptyDay')}</Text>}

                {day.stops.map((stop, index) => (
                  <View key={stop.id} style={styles.stopRow}>
                    <Pressable onPress={() => onOpenPlace(stop.place.id)} style={styles.stopMain} accessibilityRole="button" accessibilityLabel={stop.place.name}>
                      <FadeImage uri={optimizedImageUrl(stop.place.imageUrl, THUMB)} style={styles.thumb} />
                      <View style={styles.stopText}>
                        <Text style={styles.stopName} numberOfLines={1}>
                          {stop.place.name}
                        </Text>
                        <Text style={styles.stopMeta} numberOfLines={1}>
                          {stop.place.island}
                        </Text>
                        {stop.note && (
                          <Text style={styles.stopNote} numberOfLines={2}>
                            {stop.note}
                          </Text>
                        )}
                      </View>
                    </Pressable>
                    <View style={styles.stopActions}>
                      <Pressable
                        onPress={async () => report(await moveStop(day.id, stop.id, -1))}
                        disabled={index === 0 || isBusy}
                        style={[styles.smallButton, (index === 0 || isBusy) && styles.disabled]}
                        accessibilityRole="button"
                        accessibilityLabel={t('trips.moveUp')}>
                        <CaretUpIcon size={14} color={colors.textPrimary} />
                      </Pressable>
                      <Pressable
                        onPress={async () => report(await moveStop(day.id, stop.id, 1))}
                        disabled={index === day.stops.length - 1 || isBusy}
                        style={[styles.smallButton, (index === day.stops.length - 1 || isBusy) && styles.disabled]}
                        accessibilityRole="button"
                        accessibilityLabel={t('trips.moveDown')}>
                        <CaretDownIcon size={14} color={colors.textPrimary} />
                      </Pressable>
                      <Pressable
                        onPress={async () => report(await removeStop(stop.id))}
                        disabled={isBusy}
                        style={[styles.smallButton, isBusy && styles.disabled]}
                        accessibilityRole="button"
                        accessibilityLabel={t('trips.removePlace', { name: stop.place.name })}>
                        <XIcon size={14} color={colors.neutral400} />
                      </Pressable>
                    </View>
                  </View>
                ))}

                <Pressable onPress={() => setPickerDayId(day.id)} style={styles.addPlace} accessibilityRole="button">
                  <PlusIcon size={16} color={colors.accent} />
                  <Text style={styles.addPlaceLabel}>{t('trips.addPlace')}</Text>
                </Pressable>
              </View>
            );
          })}

          <Pressable
            onPress={async () => report(await addDay())}
            disabled={trip.days.length >= MAX_DAYS_PER_TRIP || isBusy}
            style={[styles.addDay, (trip.days.length >= MAX_DAYS_PER_TRIP || isBusy) && styles.disabled]}
            accessibilityRole="button">
            <PlusIcon size={16} color={colors.textPrimary} />
            <Text style={styles.addDayLabel}>{t('trips.addDay')}</Text>
          </Pressable>
        </ScrollView>
      )}

      <PlacePickerSheet
        visible={pickerDayId !== null}
        existingPlaceIds={pickerDay?.stops.map((stop) => stop.place.id) ?? []}
        onPick={handlePick}
        onClose={() => setPickerDayId(null)}
      />

      <TextPromptSheet
        visible={isRenaming}
        title={t('trips.rename')}
        initialValue={trip?.title}
        submitLabel={t('trips.save')}
        onSubmit={async (value) => {
          setIsRenaming(false);
          report(await rename(value));
        }}
        onClose={() => setIsRenaming(false)}
      />

      <Toast message={toast} onHide={() => setToast(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  topBarSpacer: { flex: 1 },
  iconButton: { width: 36, height: 36, borderRadius: radii.full, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.backgroundElevated },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  message: { fontFamily: fonts.body, fontSize: type.body.size, color: colors.textSecondary, textAlign: 'center' },
  content: { gap: spacing.md, paddingHorizontal: spacing.lg },
  title: { fontFamily: fonts.display, fontSize: type.title1.size, lineHeight: type.title1.lineHeight, color: colors.textPrimary },
  dayCard: { gap: spacing.sm, padding: spacing.md, borderRadius: radii.lg, backgroundColor: colors.backgroundElevated },
  dayHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  dayHeaderText: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  dayTitle: { fontFamily: fonts.bodySemiBold, fontSize: type.subtitle.size, color: colors.textPrimary },
  dayDate: { fontFamily: fonts.body, fontSize: type.footnote.size, color: colors.textSecondary },
  emptyDay: { fontFamily: fonts.body, fontSize: type.footnote.size, color: colors.textMuted },
  stopRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  stopMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  thumb: { width: THUMB, height: THUMB, borderRadius: radii.md, backgroundColor: colors.background },
  stopText: { flex: 1, gap: 2 },
  stopName: { fontFamily: fonts.bodySemiBold, fontSize: type.body.size, color: colors.textPrimary },
  stopMeta: { fontFamily: fonts.body, fontSize: type.footnote.size, color: colors.textSecondary },
  stopNote: { fontFamily: fonts.body, fontSize: type.caption.size, color: colors.textMuted },
  stopActions: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  smallButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: radii.full },
  disabled: { opacity: 0.3 },
  addPlace: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, borderRadius: radii.md, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.accent },
  addPlaceLabel: { fontFamily: fonts.bodySemiBold, fontSize: type.footnote.size, color: colors.accent },
  addDay: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xs, borderRadius: radii.full, borderWidth: 1, borderColor: colors.border },
  addDayLabel: { fontFamily: fonts.bodySemiBold, fontSize: type.body.size, color: colors.textPrimary },
});
