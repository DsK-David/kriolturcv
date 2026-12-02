import { CheckIcon, MagnifyingGlassIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FadeImage } from '../../components/FadeImage';
import { optimizedImageUrl } from '../../lib/imageUrl';
import { colors, fonts, radii, spacing, type } from '../../theme';
import { SEARCH_CATEGORIES, useSearchPlacesViewModel } from '../places/useSearchPlacesViewModel';

const THUMB = 48;

type PlacePickerSheetProps = {
  visible: boolean;
  /** Place ids already in the day being edited: shown as added, not tappable. */
  existingPlaceIds: number[];
  onPick: (placeId: number) => void;
  onClose: () => void;
};

/** Search (or browse by category) and tap a place to add it to the day. Reuses the app's place search. */
export function PlacePickerSheet({ visible, existingPlaceIds, onPick, onClose }: PlacePickerSheetProps) {
  const { t } = useTranslation();
  const { query, setQuery, activeCategory, selectCategory, results, isSearching } = useSearchPlacesViewModel();
  const existing = new Set(existingPlaceIds);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('trips.cancel')} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheetWrap} pointerEvents="box-none">
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{t('trips.addPlace')}</Text>

          <View style={styles.searchBar}>
            <MagnifyingGlassIcon size={16} color={colors.neutral500} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t('trips.searchPlaces')}
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
              autoCorrect={false}
              returnKeyType="search"
            />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} keyboardShouldPersistTaps="handled">
            {SEARCH_CATEGORIES.map((category) => (
              <Pressable
                key={category}
                onPress={() => selectCategory(category)}
                style={[styles.chip, activeCategory === category && styles.chipSelected]}
                accessibilityRole="button"
                accessibilityState={{ selected: activeCategory === category }}>
                <Text style={[styles.chipLabel, activeCategory === category && styles.chipLabelSelected]}>{t(`home.category.${category}`)}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {isSearching && <ActivityIndicator color={colors.accent} />}
          {!isSearching && results === null && <Text style={styles.hint}>{t('trips.searchHint')}</Text>}
          {!isSearching && results !== null && results.length === 0 && <Text style={styles.hint}>{t('trips.noResults')}</Text>}

          {results !== null && (
            <FlatList
              data={results}
              keyExtractor={(place) => String(place.id)}
              keyboardShouldPersistTaps="handled"
              style={styles.list}
              renderItem={({ item }) => {
                const added = existing.has(item.id);
                return (
                  <Pressable
                    onPress={() => !added && onPick(item.id)}
                    disabled={added}
                    style={[styles.row, added && styles.rowAdded]}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: added }}>
                    <FadeImage uri={optimizedImageUrl(item.image_url, THUMB)} style={styles.thumb} />
                    <View style={styles.rowText}>
                      <Text style={styles.name} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.island}>{item.island}</Text>
                    </View>
                    {added && (
                      <View style={styles.addedBadge} accessible accessibilityLabel={t('trips.alreadyInDay')}>
                        <CheckIcon size={16} color={colors.accent} />
                      </View>
                    )}
                  </Pressable>
                );
              }}
            />
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.55)' },
  sheetWrap: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '85%',
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    backgroundColor: colors.backgroundElevated,
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: radii.full, backgroundColor: colors.border },
  title: { fontFamily: fonts.bodySemiBold, fontSize: type.subtitle.size, color: colors.textPrimary, textAlign: 'center' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  searchInput: { flex: 1, fontFamily: fonts.body, fontSize: type.body.size, color: colors.textPrimary },
  chips: { gap: spacing.sm },
  chip: {
    minHeight: 34,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  chipSelected: { borderColor: colors.accent, backgroundColor: colors.accentSoft },
  chipLabel: { fontFamily: fonts.bodyMedium, fontSize: type.footnote.size, color: colors.textSecondary },
  chipLabelSelected: { color: colors.textPrimary },
  hint: { fontFamily: fonts.body, fontSize: type.body.size, color: colors.textSecondary, textAlign: 'center', paddingVertical: spacing.md },
  list: { flexGrow: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  rowAdded: { opacity: 0.5 },
  thumb: { width: THUMB, height: THUMB, borderRadius: radii.md, backgroundColor: colors.background },
  rowText: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.bodySemiBold, fontSize: type.body.size, color: colors.textPrimary },
  island: { fontFamily: fonts.body, fontSize: type.footnote.size, color: colors.textSecondary },
  addedBadge: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
});
