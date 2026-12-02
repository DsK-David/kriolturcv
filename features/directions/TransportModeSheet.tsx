import { BicycleIcon, CarIcon, PersonSimpleWalkIcon, type Icon } from 'phosphor-react-native';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fonts, radii, spacing, type } from '../../theme';
import type { TransportProfile } from './directions.types';

type TransportModeSheetProps = {
  visible: boolean;
  onClose: () => void;
  onSelect: (profile: TransportProfile) => void;
};

const MODES: Array<{ profile: TransportProfile; icon: Icon; labelKey: string }> = [
  { profile: 'foot', icon: PersonSimpleWalkIcon, labelKey: 'map.directions.foot' },
  { profile: 'car', icon: CarIcon, labelKey: 'map.directions.car' },
  { profile: 'bike', icon: BicycleIcon, labelKey: 'map.directions.bike' },
];

export function TransportModeSheet({ visible, onClose, onSelect }: TransportModeSheetProps) {
  const { t } = useTranslation();

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('placeDetail.reviews.close')} />
      <View style={styles.sheetWrap}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>{t('map.directions.title')}</Text>
          <View style={styles.modesRow}>
            {MODES.map(({ profile, icon: ModeIcon, labelKey }) => (
              <Pressable
                key={profile}
                onPress={() => onSelect(profile)}
                style={styles.modeButton}
                accessibilityRole="button">
                <View style={styles.modeIconCircle}>
                  <ModeIcon size={24} weight="fill" color={colors.accent} />
                </View>
                <Text style={styles.modeLabel}>{t(labelKey)}</Text>
              </Pressable>
            ))}
          </View>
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
    fontSize: type.body.size,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  modesRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  modeButton: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  modeIconCircle: {
    width: 56,
    height: 56,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  modeLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: type.footnote.size,
    color: colors.textSecondary,
  },
});
