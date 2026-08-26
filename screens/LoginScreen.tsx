import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { ApiError } from '../api/client';
import { AuthScreenLayout } from '../components/AuthScreenLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { SocialButton } from '../components/SocialButton';
import { TextField } from '../components/TextField';
import { colors, fonts, spacing } from '../theme';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type LoginScreenProps = {
  onLogin: (input: { email: string; password: string }) => Promise<void>;
  onGoToSignup: () => void;
};

export function LoginScreen({ onLogin, onGoToSignup }: LoginScreenProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    if (!EMAIL_PATTERN.test(email)) {
      setError(t('auth.errors.invalidEmail'));
      return;
    }
    if (password.length < 8) {
      setError(t('auth.errors.passwordTooShort'));
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onLogin({ email: email.trim().toLowerCase(), password });
    } catch (err) {
      if (__DEV__) {
        // Real cause of the failure, visible on-screen instead of only in
        // the Metro terminal — an ApiError means the request reached the
        // backend (status/body below); anything else (e.g. "Network request
        // failed") means it never got there at all (wrong host/IP, backend
        // down, phone and Mac not on the same network).
        const debugDetail =
          err instanceof ApiError
            ? `[DEBUG] HTTP ${err.status}: ${err.message}\n${JSON.stringify(err.body)}`
            : `[DEBUG] ${err instanceof Error ? err.stack ?? err.message : String(err)}`;
        console.error('Login failed', err);
        setError(debugDetail);
      } else {
        setError(err instanceof ApiError ? err.message : t('auth.errors.generic'));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleMockSocial() {
    Alert.alert(t('auth.comingSoon'));
  }

  return (
    <AuthScreenLayout title={t('auth.login.title')} subtitle={t('auth.login.subtitle')}>
      <TextField
        label={t('auth.login.emailLabel')}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
      />
      <TextField
        label={t('auth.login.passwordLabel')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        textContentType="password"
        autoComplete="password"
      />
      {error && <Text style={styles.formError}>{error}</Text>}

      <PrimaryButton label={isSubmitting ? '…' : t('auth.login.submit')} onPress={handleSubmit} />

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerLabel}>{t('auth.login.orDivider')}</Text>
        <View style={styles.dividerLine} />
      </View>

      <SocialButton icon="logo-google" label={t('auth.login.google')} onPress={handleMockSocial} />
      <SocialButton icon="logo-apple" label={t('auth.login.apple')} onPress={handleMockSocial} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('auth.login.noAccount')} </Text>
        <Pressable onPress={onGoToSignup} accessibilityRole="button">
          <Text style={styles.footerLink}>{t('auth.login.signUpLink')}</Text>
        </Pressable>
      </View>
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  formError: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.danger,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerLabel: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textMuted,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.sm,
  },
  footerText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.textSecondary,
  },
  footerLink: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: colors.accent,
  },
});
