import { ArrowLeftIcon, MagnifyingGlassIcon } from 'phosphor-react-native';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { searchPlaces, type PlaceDetail } from '../api/places';
import { ExperienceCard } from '../components/ExperienceCard';
import { searchPlaceholder } from '../content/kriolu';
import { colors, fonts, radii, spacing, type } from '../theme';

type SearchScreenProps = {
  onBack: () => void;
  onOpenPlace: (id: number) => void;
};

const DEBOUNCE_MS = 300;

export function SearchScreen({ onBack, onOpenPlace }: SearchScreenProps) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceDetail[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const requestId = useRef(0);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length === 0) {
      setResults(null);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const currentRequest = ++requestId.current;
    const timeoutId = setTimeout(() => {
      searchPlaces(trimmed)
        .then((places) => {
          if (requestId.current === currentRequest) {
            setResults(places);
            setIsSearching(false);
          }
        })
        .catch(() => {
          if (requestId.current === currentRequest) {
            setResults([]);
            setIsSearching(false);
          }
        });
    }, DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [query]);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('search.back')}>
          <ArrowLeftIcon size={20} color={colors.textPrimary} />
        </Pressable>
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
      </View>

      <ScrollView contentContainerStyle={styles.results} keyboardShouldPersistTaps="handled">
        {isSearching && (
          <View style={styles.centered}>
            <ActivityIndicator color={colors.accent} />
          </View>
        )}

        {!isSearching && query.trim().length === 0 && (
          <Text style={styles.hintText}>{t('search.prompt')}</Text>
        )}

        {!isSearching && results !== null && results.length === 0 && (
          <Text style={styles.hintText}>{t('search.empty', { query: query.trim() })}</Text>
        )}

        {!isSearching &&
          results &&
          results.map((place) => (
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
    borderRadius: radii.md,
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
  results: {
    padding: spacing.lg,
    paddingTop: 0,
    gap: spacing.md,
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
