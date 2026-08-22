import { LinearGradient } from 'expo-linear-gradient';
import { PathIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing } from '../theme';

type FeaturedPickCardProps = {
  island: string;
  name: string;
  description: string;
};

/**
 * Same visual slot as the source design's "Your Plan · Day X of Y" card —
 * but there's no trip/itinerary data model yet, so faking a day count would
 * be misleading. This surfaces the top feed pick instead, honestly labeled.
 */
export function FeaturedPickCard({ island, name, description }: FeaturedPickCardProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.cardBorder}>
      <LinearGradient
        colors={['rgba(66, 58, 106, 0.5)', 'rgba(35, 37, 50, 0.5)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.card}>
        <View style={styles.eyebrowRow}>
          <PathIcon size={15} weight="fill" color={colors.accent} />
          <Text style={styles.eyebrow}>{t('home.featuredPick.eyebrow', { island })}</Text>
        </View>
        <Text style={styles.title}>{name}</Text>
        <Text style={styles.subtitle} numberOfLines={2}>
          {description}
        </Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  cardBorder: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.accent800,
    overflow: 'hidden',
  },
  card: {
    padding: spacing.md,
    gap: 4,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 10.5,
    letterSpacing: 1,
    color: colors.accent300,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.bodyMedium,
    fontSize: 16.5,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 12.5,
    color: colors.neutral400,
  },
});
