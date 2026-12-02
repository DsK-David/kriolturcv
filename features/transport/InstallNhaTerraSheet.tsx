import { useTranslation } from 'react-i18next';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing, type } from '../../theme';

type InstallNhaTerraSheetProps = {
  visible: boolean;
  /** Store page for this platform; empty while the app is not published yet. */
  storeUrl: string;
  onClose: () => void;
};

/** Shown when the Nha Terra app is not on the phone: say why, and send to the store when there is one. */
export function InstallNhaTerraSheet({ visible, storeUrl, onClose }: InstallNhaTerraSheetProps) {
  const { t } = useTranslation();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('placeDetail.reviews.close')} />
      <View style={styles.sheetWrap}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{t('map.directions.ride.installTitle')}</Text>
          <Text style={styles.body}>{storeUrl ? t('map.directions.ride.installBody') : t('map.directions.ride.installUnavailable')}</Text>

          {storeUrl ? (
            <Pressable onPress={() => Linking.openURL(storeUrl).catch(() => undefined)} style={styles.button} accessibilityRole="button">
              <Text style={styles.buttonLabel}>{t('map.directions.ride.installStore')}</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={onClose} style={styles.secondaryButton} accessibilityRole="button">
            <Text style={styles.secondaryLabel}>{t('placeDetail.reviews.close')}</Text>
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
  body: {
    fontFamily: fonts.body,
    fontSize: type.body.size,
    lineHeight: type.body.lineHeight,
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
  buttonLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.background,
  },
  secondaryButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.body.size,
    color: colors.textSecondary,
  },
});
