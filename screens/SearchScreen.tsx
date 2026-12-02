import { MagnifyingGlassIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { searchPlaceholder } from '../content/kriolu';
import { ExperienceCard } from '../features/places/ExperienceCard';
import { SEARCH_CATEGORIES, useSearchPlacesViewModel } from '../features/places/useSearchPlacesViewModel';
import { colors, fonts, radii, spacing, type } from '../theme';

type SearchScreenProps = {
  onBack: () => void;
  onOpenPlace: (id: number) => void;
};

export function SearchScreen({ onBack, onOpenPlace }: SearchScreenProps) {
  const { t } = useTranslation();
  const { query, setQuery, activeCategory, selectCategory, results, isSearching } = useSearchPlacesViewModel();

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.inputRow}>
          <MagnifyingGlassIcon size={16} color={colors.neutral500} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={searchPlaceholder}
            placeholderTextColor={colors.textMuted}
            style={styles.input}
            autoFocus
            autoCapitalize="none"
            returnKeyType="search"
          />
        </View>
        <Pressable onPress={onBack} hitSlop={8} accessibilityRole="button">
          <Text style={styles.cancelLabel}>{t('search.cancel')}</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsRow}>
        {SEARCH_CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <Pressable
              key={category}
              onPress={() => selectCategory(category)}
              style={[styles.chip, isActive && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}>
              <Text style={[styles.chipLabel, isActive && styles.chipLabelActive]}>{t(`home.category.${category}`)}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.results} keyboardShouldPersistTaps="handled">
        {isSearching && (
          <View style={styles.centered}>
            <ActivityIndicator color={colors.accent} />
          </View>
        )}

        {!isSearching && !activeCategory && query.trim().length === 0 && (
          <Text style={styles.hintText}>{t('search.prompt')}</Text>
        )}

        {!isSearching && results !== null && results.length === 0 && (
          <Text style={styles.hintText}>{t('search.empty', { query: query.trim() })}</Text>
        )}

        {!isSearching && results && results.length > 0 && (
          <>
            <Text style={styles.resultsLabel}>{t('search.resultsLabel')}</Text>
            {results.map((place) => (
              <ExperienceCard
                key={place.id}
                photoUrl={place.image_url}
                island={place.island}
                name={place.name}
                category={place.category}
                rating={place.rating}
                entryPrice={place.entry_price}
                onPress={() => onOpenPlace(place.id)}
              />
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  inputRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    height: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: type.bodyLg.size,
    color: colors.textPrimary,
  },
  cancelLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.accent,
  },
  chipsScroll: {
    flexGrow: 0,
    marginBottom: spacing.sm,
  },
  chipsRow: {
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  chip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  chipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  chipLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.textSecondary,
  },
  chipLabelActive: {
    fontFamily: fonts.bodySemiBold,
    color: colors.accent,
  },
  results: {
    padding: spacing.lg,
    paddingTop: 0,
    gap: spacing.md,
  },
  resultsLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    letterSpacing: 1.4,
    color: colors.neutral500,
    textTransform: 'uppercase',
  },
  centered: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  hintText: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.textMuted,
    textAlign: 'center',
    paddingTop: spacing.xl,
  },
});
