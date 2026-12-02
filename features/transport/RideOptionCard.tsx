import { CarProfileIcon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing, type } from '../../theme';
import { formatPrice } from './formatPrice';
import type { RideQuote } from './transport.types';

type RideOptionCardProps = {
  /** null = the user has not agreed yet to send origin/destination to Nha Terra. */
  consentGiven: boolean | null;
  isLoading: boolean;
  quote: RideQuote | null;
  onAcceptAndLoad: () => void;
  onRequest: () => void;
};

/**
 * The "ask Nha Terra for a car" row under a car route. Renders nothing while
 * it has nothing honest to say (storage still loading, no service on this
 * trip, partner down) — the route itself must never look broken because of it.
 */
export function RideOptionCard({ consentGiven, isLoading, quote, onAcceptAndLoad, onRequest }: RideOptionCardProps) {
  const { t, i18n } = useTranslation();

  if (consentGiven === null) return null;

  if (consentGiven === false) {
    return (
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.iconCircle}>
            <CarProfileIcon size={20} weight="fill" color={colors.accent} />
          </View>
          <View style={styles.textBlock}>
            <Text style={styles.title}>{t('map.directions.ride.title')}</Text>
            <Text style={styles.subtitle}>{t('map.directions.ride.consent')}</Text>
          </View>
        </View>
        <Pressable onPress={onAcceptAndLoad} style={styles.button} accessibilityRole="button">
          <Text style={styles.buttonLabel}>{t('map.directions.ride.seePrice')}</Text>
        </Pressable>
      </View>
    );
  }

  if (isLoading) {
    return (
      <View style={[styles.card, styles.row]}>
        <ActivityIndicator size="small" color={colors.accent} />
        <Text style={styles.subtitle}>{t('map.directions.ride.loading')}</Text>
      </View>
    );
  }

  if (!quote || !quote.available) return null;

  const hasDrivers = quote.driversNearby > 0;
  const subtitle = hasDrivers
    ? quote.pickupEtaMinutes !== null
      ? t('map.directions.ride.eta', { minutes: quote.pickupEtaMinutes })
      : t('map.directions.ride.available')
    : t('map.directions.ride.noDrivers');

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.iconCircle}>
          <CarProfileIcon size={20} weight="fill" color={colors.accent} />
        </View>
        <View style={styles.textBlock}>
          <Text style={styles.title}>
            {t('map.directions.ride.provider')} · {formatPrice(quote.price, quote.currency, i18n.language)}
          </Text>
          <Text style={styles.subtitle}>
            {subtitle}
            {quote.nightSurcharge ? ` · ${t('map.directions.ride.night')}` : ''}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onRequest}
        disabled={!hasDrivers}
        style={[styles.button, !hasDrivers && styles.buttonDisabled]}
        accessibilityRole="button"
        accessibilityState={{ disabled: !hasDrivers }}>
        <Text style={styles.buttonLabel}>{t('map.directions.ride.request')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: type.footnote.size,
    lineHeight: type.footnote.lineHeight,
    color: colors.textSecondary,
  },
  button: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
    backgroundColor: colors.accent,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.background,
  },
});
