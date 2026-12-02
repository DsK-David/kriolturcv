import { ArrowLeftIcon, BookmarkSimpleIcon, ClockIcon, HeartIcon, MapPinIcon, StarIcon, TicketIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../features/auth/useAuth';
import { FadeImage } from '../components/FadeImage';
import { Toast } from '../components/Toast';
import { AddToTripSheet } from '../features/trips/AddToTripSheet';
import { ReviewsSection } from '../features/reviews/ReviewsSection';
import { usePlaceDetailViewModel } from '../features/places/usePlaceDetailViewModel';
import { optimizedImageUrl } from '../lib/imageUrl';
import { colors, fonts, radii, spacing, type } from '../theme';

type PlaceDetailScreenProps = {
  placeId: number;
  onBack: () => void;
};

const HERO_HEIGHT = 260;
const HERO_WIDTH = 480;

export function PlaceDetailScreen({ placeId, onBack }: PlaceDetailScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { place, liked, likeCount, error, toggleLike, refetch } = usePlaceDetailViewModel(placeId);
  const [isAddToTripOpen, setIsAddToTripOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{t('placeDetail.error')}</Text>
        <Pressable onPress={onBack} accessibilityRole="button" style={styles.backLink}>
          <Text style={styles.backLinkText}>{t('placeDetail.back')}</Text>
        </Pressable>
      </View>
    );
  }

  if (!place) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <Animated.View style={styles.root} entering={FadeIn.duration(220)}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'android' ? 'height' : undefined}>
        {/* iOS: automaticallyAdjustKeyboardInsets is RN's current (Fabric-native) way to
            keep a focused input visible above the keyboard — it defaults to false.
            Android gets there via KeyboardAvoidingView's 'height' behavior instead. */}
        <ScrollView bounces={false} automaticallyAdjustKeyboardInsets>
          <View style={styles.heroWrap}>
            <FadeImage uri={optimizedImageUrl(place.image_url, HERO_WIDTH)} style={styles.hero} />
            <Pressable
              onPress={onBack}
              style={[styles.backButton, { top: insets.top + spacing.sm }]}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('placeDetail.back')}>
              <ArrowLeftIcon size={18} color={colors.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.content}>
            <View style={styles.headerRow}>
              <View style={styles.headerText}>
                <Text style={styles.island}>{place.island}</Text>
                <Text style={styles.title}>{place.name}</Text>
              </View>
              {user && (
                <Pressable
                  onPress={() => setIsAddToTripOpen(true)}
                  style={styles.likeButton}
                  accessibilityRole="button"
                  accessibilityLabel={t('trips.addToTrip')}>
                  <BookmarkSimpleIcon size={18} color={colors.neutral300} />
                </Pressable>
              )}
              <Pressable
                onPress={toggleLike}
                style={styles.likeButton}
                accessibilityRole="button"
                accessibilityLabel={t(liked ? 'placeDetail.unlike' : 'placeDetail.like')}>
                <HeartIcon size={18} weight={liked ? 'fill' : 'regular'} color={liked ? colors.danger : colors.neutral300} />
                <Text style={styles.likeCount}>{likeCount}</Text>
              </Pressable>
            </View>

            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <StarIcon size={14} weight="fill" color={colors.accent400} />
                <Text style={styles.metaText}>{place.rating.toFixed(1)}</Text>
              </View>
              <Text style={styles.metaText}>{t(`home.category.${place.category}`)}</Text>
              {place.opening_hours && (
                <View style={styles.metaItem}>
                  <ClockIcon size={14} color={colors.neutral400} />
                  <Text style={styles.metaText}>{place.opening_hours}</Text>
                </View>
              )}
              {place.entry_price && (
                <View style={styles.metaItem}>
                  <TicketIcon size={14} color={colors.neutral400} />
                  <Text style={styles.metaText}>{place.entry_price}</Text>
                </View>
              )}
            </View>

            <Text style={styles.description}>{place.description}</Text>

            <View style={styles.locationRow}>
              <MapPinIcon size={14} color={colors.neutral500} />
              <Text style={styles.locationText}>
                {place.latitude.toFixed(4)}, {place.longitude.toFixed(4)}
              </Text>
            </View>

            <ReviewsSection placeId={placeId} userId={user?.id} onPlaceRatingChanged={refetch} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <AddToTripSheet
        visible={isAddToTripOpen}
        placeId={placeId}
        onAdded={(tripTitle, dayNumber) => {
          setIsAddToTripOpen(false);
          setToast(t('trips.addedToTrip', { trip: tripTitle, day: dayNumber }));
        }}
        onClose={() => setIsAddToTripOpen(false)}
      />
      <Toast message={toast} onHide={() => setToast(null)} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.background,
  },
  errorText: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.danger,
    paddingHorizontal: spacing.lg,
    textAlign: 'center',
  },
  backLink: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  backLinkText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.accent,
  },
  heroWrap: {
    height: HERO_HEIGHT,
  },
  hero: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.backgroundElevated,
  },
  backButton: {
    position: 'absolute',
    left: spacing.lg,
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  island: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    lineHeight: type.eyebrow.lineHeight,
    letterSpacing: 1.4,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: type.title1.size,
    lineHeight: type.title1.lineHeight,
    color: colors.textPrimary,
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  likeCount: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.caption.size,
    color: colors.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.textSecondary,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textSecondary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    color: colors.neutral500,
  },
});
