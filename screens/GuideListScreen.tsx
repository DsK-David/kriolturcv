import { SealCheckIcon, StarIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchGuides, type Guide } from '../api/guides';
import { FilterChips } from '../components/FilterChips';
import { ScreenState } from '../components/ScreenState';
import { useRemote } from '../hooks/useRemote';
import { colors, fonts, radii, spacing, type } from '../theme';

export const AVAILABILITY_COLORS: Record<Guide['availability'], string> = {
  available: '#3fa774',
  busy: '#d9a23b',
  offline: colors.neutral600,
};

type GuideListScreenProps = {
  onOpenGuide: (guide: Guide) => void;
};

export function GuideListScreen({ onOpenGuide }: GuideListScreenProps) {
  const { t } = useTranslation();
  const { data: guides, hasError, retry } = useRemote(fetchGuides);
  const [island, setIsland] = useState<string | null>(null);

  const islands = [...new Set((guides ?? []).map((guide) => guide.island))];
  const visible = (guides ?? []).filter((guide) => !island || guide.island === island);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{t('guides.title')}</Text>
          <Text style={styles.subtitle}>{t('guides.subtitle')}</Text>
        </View>

        {!guides && <ScreenState hasError={hasError} onRetry={retry} />}

        {guides && (
          <FilterChips
            allLabel={t('map.allIslands')}
            options={islands.map((id) => ({ id, label: id }))}
            selected={island}
            onSelect={setIsland}
          />
        )}

        <View style={styles.list}>
          {guides && visible.length === 0 && <Text style={styles.subtitle}>{t('guides.empty')}</Text>}
          {visible.map((guide) => (
            <Pressable
              key={guide.id}
              onPress={() => onOpenGuide(guide)}
              style={styles.card}
              accessibilityRole="button"
              accessibilityLabel={guide.name}>
              <Image source={{ uri: guide.avatar }} style={styles.avatar} />
              <View style={styles.body}>
                <View style={styles.row}>
                  <Text style={styles.name}>{guide.name}</Text>
                  {guide.verified && <SealCheckIcon size={15} weight="fill" color={colors.accent} />}
                </View>
                <Text style={styles.meta}>
                  {guide.island} · {t('guides.perHour', { price: guide.hourly_rate })}
                </Text>
                <View style={styles.row}>
                  <StarIcon size={11} weight="fill" color={colors.accent400} />
                  <Text style={styles.meta}>
                    {guide.rating.toFixed(1)} ({guide.review_count})
                  </Text>
                  <View style={[styles.dot, { backgroundColor: AVAILABILITY_COLORS[guide.availability] }]} />
                  <Text style={styles.meta}>{t(`guides.availability.${guide.availability}`)}</Text>
                </View>
                <Text style={styles.specialties} numberOfLines={1}>
                  {guide.specialties.join(' · ')}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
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
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  header: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xs,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: type.title1.size,
    lineHeight: type.title1.lineHeight,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
    color: colors.textSecondary,
  },
  list: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radii.full,
    backgroundColor: colors.neutral800,
  },
  body: {
    flex: 1,
    gap: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  name: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    color: colors.textSecondary,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: radii.full,
    marginLeft: spacing.sm,
  },
  specialties: {
    fontFamily: fonts.body,
    fontSize: type.caption.size,
    color: colors.accent300,
  },
});
