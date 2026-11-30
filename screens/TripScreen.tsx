import { PathIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchFavorites } from '../api/favorites';
import { ExperienceCard } from '../components/ExperienceCard';
import { ScreenState } from '../components/ScreenState';
import { useRemote } from '../hooks/useRemote';
import { colors, fonts, radii, spacing, type } from '../theme';

type TripScreenProps = {
  /** Changes when saved places may have changed, to reload the list. */
  version: number;
  onOpenPlace: (id: number) => void;
  onExplore: () => void;
};

export function TripScreen({ version, onOpenPlace, onExplore }: TripScreenProps) {
  const { t } = useTranslation();
  const { data: places, hasError, retry } = useRemote(fetchFavorites, version);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>{t('trip.title')}</Text>

        {(!places || hasError) && <ScreenState hasError={hasError} onRetry={retry} />}

        {places && places.length === 0 && (
          <View style={styles.empty}>
            <PathIcon size={32} color={colors.neutral500} />
            <Text style={styles.emptyText}>{t('trip.empty')}</Text>
            <Pressable onPress={onExplore} style={styles.button} accessibilityRole="button">
              <Text style={styles.buttonLabel}>{t('trip.explore')}</Text>
            </Pressable>
          </View>
        )}

        {places && places.length > 0 && (
          <>
            <Text style={styles.subtitle}>{t('trip.count', { count: places.length })}</Text>
            {places.map((place) => (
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
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: type.title1.size,
    lineHeight: type.title1.lineHeight,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    letterSpacing: 1.4,
    color: colors.neutral500,
    textTransform: 'uppercase',
  },
  empty: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  button: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.full,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  buttonLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: type.body.size,
    color: colors.accent,
  },
});
