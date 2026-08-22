import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, FadeInDown, FadeOut } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts, spacing } from '../theme';
import { AtmosphericGlow } from './AtmosphericGlow';

const ENTER_EASE = Easing.bezier(0.4, 0, 0.2, 1);

type AuthScreenLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

/** Shared scaffold for Login/Signup: glow atmosphere, Fraunces header, entrance motion. */
export function AuthScreenLayout({ title, subtitle, children }: AuthScreenLayoutProps) {
  return (
    <Animated.View
      style={styles.root}
      entering={FadeInDown.duration(420).easing(ENTER_EASE)}
      exiting={FadeOut.duration(180)}>
      <AtmosphericGlow centerTop={-110} centerRight={-70} />

      <SafeAreaView style={styles.content} edges={['top', 'bottom', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.eyebrow}>Krioltur</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>

          <View style={styles.formSlot}>{children}</View>
        </ScrollView>
      </SafeAreaView>
    </Animated.View>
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
  },
  scrollContent: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    letterSpacing: 1.5,
    color: colors.accent,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  formSlot: {
    gap: spacing.md,
  },
});
