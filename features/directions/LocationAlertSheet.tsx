import { useTranslation } from 'react-i18next';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing, type } from '../../theme';

type LocationAlertSheetProps = {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
};

/**
 * Same bottom-sheet look as TransportModeSheet/ReviewFormModal — replaces a
 * native Alert.alert for location-permission/availability issues, which
 * broke the app's visual identity (the same lesson krioltur already learned
 * and fixed, see CORRECOES_BUGS.md item 55).
 */
export function LocationAlertSheet({ visible, title, message, onClose }: LocationAlertSheetProps) {
  const { t } = useTranslation();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('map.close')} />
      <View style={styles.sheetWrap}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <Pressable onPress={onClose} style={styles.button} accessibilityRole="button">
            <Text style={styles.buttonLabel}>{t('map.close')}</Text>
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
    gap: spacing.sm,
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
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: type.body.size,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  message: {
    fontFamily: fonts.body,
    fontSize: type.footnote.size,
    lineHeight: type.footnote.lineHeight,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  button: {
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radii.full,
    borderWidth: 1.5,
    borderColor: colors.accent,
  },
  buttonLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: type.body.size,
    color: colors.accent,
  },
});
