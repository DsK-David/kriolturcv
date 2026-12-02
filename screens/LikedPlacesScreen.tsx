import { ArrowLeftIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExperienceCard } from '../features/places/ExperienceCard';
import { useLikedPlacesViewModel } from '../features/places/useLikedPlacesViewModel';
import { colors, fonts, radii, spacing, type } from '../theme';

type LikedPlacesScreenProps = {
  onBack: () => void;
  onOpenPlace: (id: number) => void;
};

export function LikedPlacesScreen({ onBack, onOpenPlace }: LikedPlacesScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { places, error } = useLikedPlacesViewModel();

  return (
    <View style={styles.root}>
      <ScrollView bounces={false}>
        <View style={[styles.headerRow, { paddingTop: insets.top + spacing.sm }]}>
          <Pressable
            onPress={onBack}
            style={styles.backButton}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('likedPlaces.back')}>
            <ArrowLeftIcon size={18} color={colors.textPrimary} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{t('likedPlaces.title')}</Text>
          <Text style={styles.subtitle}>
            {places === null ? t('likedPlaces.loading') : t('likedPlaces.count', { count: places.length })}
          </Text>

          {error && <Text style={styles.errorText}>{t('likedPlaces.error')}</Text>}

          {places === null && !error && (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.accent} />
            </View>
          )}

          {places && places.length === 0 && !error && <Text style={styles.emptyText}>{t('likedPlaces.empty')}</Text>}

          {places && places.length > 0 && (
            <Animated.View style={styles.list} entering={FadeIn.duration(220)}>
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
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.chipBackground,
    borderWidth: 1,
    borderColor: colors.border,
  },
  content: {
    padding: spacing.lg,
    paddingTop: 0,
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
    lineHeight: type.eyebrow.lineHeight,
    letterSpacing: 1,
    color: colors.neutral500,
    textTransform: 'uppercase',
    marginTop: -spacing.sm,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.danger,
  },
  loading: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.textMuted,
  },
  list: {
    gap: spacing.md,
  },
});
