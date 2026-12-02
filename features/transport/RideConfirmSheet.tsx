import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing, type } from '../../theme';
import { formatPrice } from './formatPrice';
import type { AvailableRideQuote } from './transport.types';

type RideConfirmSheetProps = {
  visible: boolean;
  quote: AvailableRideQuote | null;
  destinationName: string;
  /** True while the price is being refreshed because the quote went stale. */
  isRefreshing: boolean;
  /** True right after a refresh changed the price: ask the user to look again. */
  priceChanged: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

/** Last stop before leaving the app: states what will happen and that the price is an estimate. */
export function RideConfirmSheet({ visible, quote, destinationName, isRefreshing, priceChanged, onConfirm, onClose }: RideConfirmSheetProps) {
  const { t, i18n } = useTranslation();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('placeDetail.reviews.close')} />
      <View style={styles.sheetWrap}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{t('map.directions.ride.confirmTitle')}</Text>

          <View style={styles.tripBox}>
            <Text style={styles.tripLine}>{t('map.directions.ride.from')}</Text>
            <Text style={styles.tripLine} numberOfLines={1}>
              {t('map.directions.ride.to', { name: destinationName })}
            </Text>
          </View>

          {quote && <Text style={styles.price}>{formatPrice(quote.price, quote.currency, i18n.language)}</Text>}
          {priceChanged && <Text style={styles.warning}>{t('map.directions.ride.confirmRefreshed')}</Text>}
          <Text style={styles.note}>{t('map.directions.ride.confirmNote')}</Text>

          <Pressable onPress={onConfirm} disabled={isRefreshing || !quote} style={[styles.button, (isRefreshing || !quote) && styles.buttonDisabled]} accessibilityRole="button">
            {isRefreshing ? (
              <ActivityIndicator size="small" color={colors.background} />
            ) : (
              <Text style={styles.buttonLabel}>{t('map.directions.ride.open')}</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  sheetWrap: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    backgroundColor: colors.backgroundElevated,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: colors.border,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.subtitle.size,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  tripBox: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.background,
  },
  tripLine: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.body.size,
    color: colors.textPrimary,
  },
  price: {
    fontFamily: fonts.display,
    fontSize: type.title1.size,
    lineHeight: type.title1.lineHeight,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  warning: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.accent,
    textAlign: 'center',
  },
  note: {
    fontFamily: fonts.body,
    fontSize: type.footnote.size,
    lineHeight: type.footnote.lineHeight,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
    backgroundColor: colors.accent,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.background,
  },
});
