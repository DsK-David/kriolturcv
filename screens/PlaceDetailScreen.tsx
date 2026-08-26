import { ArrowLeftIcon, ClockIcon, HeartIcon, MapPinIcon, StarIcon, TicketIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { checkLike, fetchPlaceById, toggleLike, type PlaceDetail } from '../api/places';
import { colors, fonts, radii, spacing, type } from '../theme';

type PlaceDetailScreenProps = {
  placeId: number;
  onBack: () => void;
};

const HERO_HEIGHT = 260;

export function PlaceDetailScreen({ placeId, onBack }: PlaceDetailScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [place, setPlace] = useState<PlaceDetail | null>(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isTogglingLike, setIsTogglingLike] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    Promise.all([fetchPlaceById(placeId), checkLike(placeId).catch(() => ({ liked: false }))])
      .then(([placeResult, likeResult]) => {
        if (cancelled) return;
        setPlace(placeResult);
        setLikeCount(placeResult.likes);
        setLiked(likeResult.liked);
      })
      .catch(() => {
        if (!cancelled) setError(t('placeDetail.error'));
      });

    return () => {
      cancelled = true;
    };
  }, [placeId, t]);

  async function handleToggleLike() {
    if (isTogglingLike) return;
    setIsTogglingLike(true);
    try {
      const result = await toggleLike(placeId);
      setLiked(result.liked);
      setLikeCount(result.likes);
    } catch {
      // Silently ignored: like state just doesn't change, place detail
      // otherwise stays fully usable.
    } finally {
      setIsTogglingLike(false);
    }
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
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
    <View style={styles.root}>
      <ScrollView bounces={false}>
        <View style={styles.heroWrap}>
          <Image source={{ uri: place.image_url }} style={styles.hero} resizeMode="cover" />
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
            <Pressable
              onPress={handleToggleLike}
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
