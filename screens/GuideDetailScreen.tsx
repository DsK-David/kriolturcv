import { ArrowLeftIcon, PhoneIcon, SealCheckIcon, StarIcon, WhatsappLogoIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { Guide } from '../api/guides';
import { colors, fonts, radii, spacing, type } from '../theme';
import { AVAILABILITY_COLORS } from './GuideListScreen';

type GuideDetailScreenProps = {
  guide: Guide;
  onBack: () => void;
};

export function GuideDetailScreen({ guide, onBack }: GuideDetailScreenProps) {
  const { t } = useTranslation();
  const digits = guide.phone.replace(/\D/g, '');

  function open(url: string) {
    Linking.openURL(url).catch(() => Alert.alert(t('guides.contactUnavailable'), guide.phone));
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={onBack} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('search.back')}>
          <ArrowLeftIcon size={22} color={colors.textPrimary} />
        </Pressable>

        <View style={styles.header}>
          <Image source={{ uri: guide.avatar }} style={styles.avatar} />
          <View style={styles.row}>
            <Text style={styles.name}>{guide.name}</Text>
            {guide.verified && <SealCheckIcon size={18} weight="fill" color={colors.accent} />}
          </View>
          <Text style={styles.meta}>
            {guide.island} · {t('guides.perHour', { price: guide.hourly_rate })}
          </Text>
          <View style={styles.row}>
            <StarIcon size={13} weight="fill" color={colors.accent400} />
            <Text style={styles.meta}>
              {guide.rating.toFixed(1)} ({guide.review_count})
            </Text>
            <View style={[styles.dot, { backgroundColor: AVAILABILITY_COLORS[guide.availability] }]} />
            <Text style={styles.meta}>{t(`guides.availability.${guide.availability}`)}</Text>
          </View>
        </View>

        {guide.bio ? <Text style={styles.bio}>{guide.bio}</Text> : null}

        {(
          [
            ['guides.specialties', guide.specialties],
            ['guides.languages', guide.languages],
          ] as const
        ).map(([labelKey, values]) => (
          <View key={labelKey} style={styles.section}>
            <Text style={styles.sectionTitle}>{t(labelKey)}</Text>
            <View style={styles.tags}>
              {values.map((value) => (
                <View key={value} style={styles.tag}>
                  <Text style={styles.tagLabel}>{value}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

        <Pressable style={styles.primary} onPress={() => open(`https://wa.me/${digits}`)} accessibilityRole="button">
          <WhatsappLogoIcon size={18} color={colors.accent} />
          <Text style={styles.primaryLabel}>WhatsApp</Text>
        </Pressable>
        <Pressable style={styles.secondary} onPress={() => open(`tel:+${digits}`)} accessibilityRole="button">
          <PhoneIcon size={18} color={colors.textPrimary} />
          <Text style={styles.secondaryLabel}>{t('guides.call')}</Text>
        </Pressable>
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
  header: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  avatar: {
    width: 104,
    height: 104,
    borderRadius: radii.full,
    backgroundColor: colors.neutral800,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: type.title2.size,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: type.footnote.size,
    color: colors.textSecondary,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radii.full,
    marginLeft: spacing.sm,
  },
  bio: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textSecondary,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: type.eyebrow.size,
    letterSpacing: 1.4,
    color: colors.neutral500,
    textTransform: 'uppercase',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagLabel: {
    fontFamily: fonts.body,
    fontSize: type.footnote.size,
    color: colors.neutral300,
  },
  primary: {
    flexDirection: 'row',
    gap: spacing.sm,
    height: 52,
    borderRadius: radii.full,
    borderWidth: 1.5,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  primaryLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: type.bodyLg.size,
    color: colors.accent,
  },
  secondary: {
    flexDirection: 'row',
    gap: spacing.sm,
    height: 52,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.textPrimary,
  },
});
