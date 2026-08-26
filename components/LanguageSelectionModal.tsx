import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import en from '../i18n/locales/en.json';
import fr from '../i18n/locales/fr.json';
import ptPT from '../i18n/locales/pt-PT.json';
import type { SupportedLanguage } from '../i18n/detectLocale';
import { colors, fonts, spacing } from '../theme';
import { AtmosphericGlow } from './AtmosphericGlow';
import { CrossfadeText } from './CrossfadeText';
import { LanguageOptionCard } from './LanguageOptionCard';
import { PrimaryButton } from './PrimaryButton';

// Preview copy is read straight from the locale files rather than through
// i18next, so browsing options here never mutates the app's actual language
// until the user taps Continue.
const PREVIEW_COPY: Record<SupportedLanguage, { title: string; subtitle: string; continue: string }> = {
  en: { title: en.languageSelection.title, subtitle: en.languageSelection.subtitle, continue: en.languageSelection.continue },
  fr: { title: fr.languageSelection.title, subtitle: fr.languageSelection.subtitle, continue: fr.languageSelection.continue },
  'pt-PT': { title: ptPT.languageSelection.title, subtitle: ptPT.languageSelection.subtitle, continue: ptPT.languageSelection.continue },
};

const LANGUAGE_OPTIONS: { code: SupportedLanguage; badge: string; nativeName: string }[] = [
  { code: 'en', badge: 'EN', nativeName: 'English' },
  { code: 'fr', badge: 'FR', nativeName: 'Français' },
  { code: 'pt-PT', badge: 'PT', nativeName: 'Português' },
];

type LanguageSelectionModalProps = {
  initialLanguage: SupportedLanguage;
  onConfirm: (language: SupportedLanguage) => void;
};

// Rendered as a plain full-screen view, not a native <Modal>: it's the app's
// first screen (App.tsx swaps it in for the whole tree, never overlaid on
// top of other content), and react-native-safe-area-context insets are
// unreliable inside RN's Modal, which opens its own native window outside
// the SafeAreaProvider's measured view — that was clipping the eyebrow text
// under the status bar/notch.
export function LanguageSelectionModal({ initialLanguage, onConfirm }: LanguageSelectionModalProps) {
  const [selected, setSelected] = useState<SupportedLanguage>(initialLanguage);
  const copy = PREVIEW_COPY[selected];

  return (
    <View style={styles.root}>
      <AtmosphericGlow />

      <SafeAreaView style={styles.content} edges={['top', 'bottom', 'left', 'right']}>
        <Text style={styles.eyebrow}>Krioltur</Text>

        <View style={styles.centerGroup}>
          <View style={styles.copy}>
            <CrossfadeText text={copy.title} style={styles.title} />
            <CrossfadeText text={copy.subtitle} style={styles.subtitle} />
          </View>

          <View style={styles.options}>
            {LANGUAGE_OPTIONS.map((option) => (
              <LanguageOptionCard
                key={option.code}
                code={option.badge}
                nativeName={option.nativeName}
                selected={selected === option.code}
                onPress={() => setSelected(option.code)}
              />
            ))}
          </View>

          <View style={styles.actions}>
            <PrimaryButton
              label={<CrossfadeText text={copy.continue} style={styles.continueLabel} />}
              onPress={() => onConfirm(selected)}
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  centerGroup: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xl,
  },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 1.5,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  copy: {
    gap: spacing.sm,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 40,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textSecondary,
  },
  options: {
    gap: spacing.md,
  },
  actions: {
    gap: spacing.md,
  },
  continueLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: colors.accent,
  },
});
