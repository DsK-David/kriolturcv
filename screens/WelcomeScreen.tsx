import { HouseLineIcon, MountainsIcon, MusicNotesIcon, WavesIcon, WindIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HeroBackground } from '../components/HeroBackground';
import { InterestChip, type InterestOption } from '../components/InterestChip';
import { PrimaryButton } from '../components/PrimaryButton';
import { RotatingGreeting } from '../components/RotatingGreeting';
import { colors, fonts, spacing } from '../theme';

const HERO_HEIGHT = Dimensions.get('window').height * 0.45;

const HERO_IMAGES = [require('../assets/welcome.jpg'), require('../assets/slide2.jpg'), require('../assets/slide3.jpg')];

const INTEREST_DEFINITIONS: Array<Omit<InterestOption, 'label'> & { translationKey: string }> = [
  { id: 'family-roots', translationKey: 'interests.familyRoots', icon: HouseLineIcon },
  { id: 'kite-surf', translationKey: 'interests.kiteSurf', icon: WindIcon },
  { id: 'trails', translationKey: 'interests.trails', icon: MountainsIcon },
  { id: 'morna-food', translationKey: 'interests.mornaFood', icon: MusicNotesIcon },
  { id: 'diving', translationKey: 'interests.diving', icon: WavesIcon },
];

type WelcomeScreenProps = {
  onContinue: (selectedInterests: string[]) => void;
  onSkip: () => void;
};

export function WelcomeScreen({ onContinue, onSkip }: WelcomeScreenProps) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<Set<string>>(() => new Set(['family-roots']));

  function toggleInterest(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <View style={styles.root}>
      <HeroBackground height={HERO_HEIGHT} sources={HERO_IMAGES} />
      <SafeAreaView style={styles.content} edges={['bottom', 'left', 'right']} pointerEvents="box-none">
        <View style={styles.spacer} pointerEvents="none" />

        <View style={styles.copy}>
          <Text style={styles.eyebrow}>Krioltur</Text>
          <RotatingGreeting style={styles.title} />
          <Text style={styles.subtitle}>{t('welcome.subtitle')}</Text>
        </View>

        <View style={styles.chips}>
          {INTEREST_DEFINITIONS.map((interest) => (
            <InterestChip
              key={interest.id}
              id={interest.id}
              label={t(interest.translationKey)}
              icon={interest.icon}
              selected={selected.has(interest.id)}
              onPress={toggleInterest}
            />
          ))}
        </View>

        <View style={styles.actions}>
          <PrimaryButton label={t('welcome.continue')} onPress={() => onContinue(Array.from(selected))} />
          <Pressable onPress={onSkip} accessibilityRole="button">
            <Text style={styles.skip}>{t('welcome.skip')}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  spacer: {
    flex: 1,
    minHeight: HERO_HEIGHT * 0.55,
  },
  copy: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: colors.accent400,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 14.5,
    lineHeight: 21,
    color: colors.neutral400,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  actions: {
    marginTop: 'auto',
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  skip: {
    fontFamily: fonts.body,
    textAlign: 'center',
    fontSize: 12.5,
    color: colors.neutral500,
  },
});
