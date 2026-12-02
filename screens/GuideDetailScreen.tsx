import { ArrowLeftIcon, CheckCircleIcon, PhoneIcon, StarIcon, WhatsappLogoIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeImage } from '../components/FadeImage';
import { AVAILABILITY_COLOR } from '../features/guides/GuideCard';
import { callGuide, openWhatsApp } from '../features/guides/contactGuide';
import { useGuideDetailViewModel } from '../features/guides/useGuideDetailViewModel';
import { optimizedImageUrl } from '../lib/imageUrl';
import { colors, fonts, radii, spacing, type } from '../theme';

const AVATAR_SIZE = 96;

type GuideDetailScreenProps = {
  guideId: number;
  onBack: () => void;
};

export function GuideDetailScreen({ guideId, onBack }: GuideDetailScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { guide, error } = useGuideDetailViewModel(guideId);

  return (
    <View style={styles.root}>
      <Pressable
        onPress={onBack}
        style={[styles.backButton, { top: insets.top + spacing.sm }]}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={t('guides.back')}>
        <ArrowLeftIcon size={18} color={colors.textPrimary} />
      </Pressable>

      {!guide && !error && (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      )}

      {error && (
        <View style={styles.center}>
          <Text style={styles.message}>{t('guides.detailError')}</Text>
        </View>
      )}

      {guide && (
        <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xxl, paddingBottom: insets.bottom + spacing.xl }]}>
          <FadeImage uri={optimizedImageUrl(guide.avatar, AVATAR_SIZE)} style={styles.avatar} />
          <View style={styles.nameRow}>
            <Text style={styles.name}>{guide.name}</Text>
            {guide.verified && (
              <View accessible accessibilityLabel={t('guides.verified')}>
                <CheckCircleIcon size={20} weight="fill" color={colors.accent} />
              </View>
            )}
          </View>
          <Text style={styles.island}>{guide.island}</Text>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <View style={styles.ratingRow}>
                <StarIcon size={14} weight="fill" color={colors.accent400} />
                <Text style={styles.statValue}>{Number(guide.rating).toFixed(1)}</Text>
              </View>
              <Text style={styles.statLabel}>{t('guides.reviews', { count: guide.review_count })}</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{guide.hourly_rate}</Text>
              <Text style={styles.statLabel}>{t('guides.perHourShort')}</Text>
            </View>
            <View style={styles.stat}>
              <View style={styles.ratingRow}>
                <View style={[styles.dot, { backgroundColor: AVAILABILITY_COLOR[guide.availability] }]} />
                <Text style={styles.statValue}>{t(`guides.availability.${guide.availability}`)}</Text>
              </View>
              <Text style={styles.statLabel}>{t('guides.status')}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>{t('guides.specialties')}</Text>
          <View style={styles.tags}>
            {guide.specialties.map((specialty) => (
              <View key={specialty} style={styles.tag}>
                <Text style={styles.tagLabel}>{specialty}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>{t('guides.languages')}</Text>
          <Text style={styles.body}>{guide.languages.join(' · ')}</Text>

          <View style={styles.actions}>
            <Pressable onPress={() => openWhatsApp(guide.phone).catch(() => undefined)} style={styles.primary} accessibilityRole="button">
              <WhatsappLogoIcon size={18} weight="fill" color={colors.background} />
              <Text style={styles.primaryLabel}>{t('guides.whatsapp')}</Text>
            </Pressable>
            <Pressable onPress={() => callGuide(guide.phone).catch(() => undefined)} style={styles.secondary} accessibilityRole="button">
              <PhoneIcon size={18} color={colors.accent} />
              <Text style={styles.secondaryLabel}>{t('guides.call')}</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backButton: {
    position: 'absolute',
    left: spacing.md,
    zIndex: 2,
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.backgroundElevated,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  message: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  content: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: radii.full,
    backgroundColor: colors.backgroundElevated,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: type.title2.size,
    lineHeight: type.title2.lineHeight,
    color: colors.textPrimary,
  },
  island: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    color: colors.textSecondary,
  },
  statsRow: {
    flexDirection: 'row',
    alignSelf: 'stretch',
    justifyContent: 'space-around',
    marginVertical: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radii.lg,
    backgroundColor: colors.backgroundElevated,
  },
  stat: {
    alignItems: 'center',
    gap: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: radii.full,
  },
  statValue: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.bodyLg.size,
    color: colors.textPrimary,
  },
  statLabel: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    color: colors.textMuted,
  },
  sectionTitle: {
    alignSelf: 'flex-start',
    marginTop: spacing.md,
    fontFamily: fonts.bodySemiBold,
    fontSize: type.footnote.size,
    color: colors.neutral500,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'stretch',
    gap: spacing.sm,
  },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  tagLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.textPrimary,
  },
  body: {
    alignSelf: 'flex-start',
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textSecondary,
  },
  actions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  primary: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.full,
    backgroundColor: colors.accent,
  },
  primaryLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.background,
  },
  secondary: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  secondaryLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.accent,
  },
});
