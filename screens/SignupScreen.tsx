import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthScreenLayout } from '../components/AuthScreenLayout';
import { CountryPickerModal } from '../components/CountryPickerModal';
import { PrimaryButton } from '../components/PrimaryButton';
import { TextField } from '../components/TextField';
import { useSignupViewModel } from '../features/auth/useSignupViewModel';
import { colors, fonts, radii, spacing } from '../theme';

type SignupScreenProps = {
  onSignup: (input: { name: string; email: string; country: string; password: string }) => Promise<void>;
  onGoToLogin: () => void;
};

export function SignupScreen({ onSignup, onGoToLogin }: SignupScreenProps) {
  const { t } = useTranslation();
  const {
    name,
    setName,
    email,
    setEmail,
    country,
    setCountry,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    error,
    isSubmitting,
    submit,
  } = useSignupViewModel(onSignup);
  const [isCountryPickerVisible, setIsCountryPickerVisible] = useState(false);

  return (
    <AuthScreenLayout title={t('auth.signup.title')} subtitle={t('auth.signup.subtitle')}>
      <TextField
        label={t('auth.signup.nameLabel')}
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        textContentType="name"
        autoComplete="name"
      />
      <TextField
        label={t('auth.signup.emailLabel')}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
      />

      <View style={styles.field}>
        <Text style={styles.label}>{t('auth.signup.countryLabel')}</Text>
        <Pressable
          style={styles.countryInput}
          onPress={() => setIsCountryPickerVisible(true)}
          accessibilityRole="button">
          <Text style={country ? styles.countryValue : styles.countryPlaceholder}>
            {country || t('auth.signup.countryPlaceholder')}
          </Text>
        </Pressable>
      </View>

      <TextField
        label={t('auth.signup.passwordLabel')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        textContentType="newPassword"
        autoComplete="password-new"
      />
      <TextField
        label={t('auth.signup.confirmPasswordLabel')}
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
        textContentType="newPassword"
        autoComplete="password-new"
      />
      {error && <Text style={styles.formError}>{error}</Text>}

      <PrimaryButton label={isSubmitting ? '…' : t('auth.signup.submit')} onPress={submit} />

      <View style={styles.footer}>
        <Text style={styles.footerText}>{t('auth.signup.haveAccount')} </Text>
        <Pressable onPress={onGoToLogin} accessibilityRole="button">
          <Text style={styles.footerLink}>{t('auth.signup.loginLink')}</Text>
        </Pressable>
      </View>

      <CountryPickerModal
        visible={isCountryPickerVisible}
        onSelect={(selected) => {
          setCountry(selected);
          setIsCountryPickerVisible(false);
        }}
        onClose={() => setIsCountryPickerVisible(false)}
      />
    </AuthScreenLayout>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: colors.textSecondary,
  },
  countryInput: {
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBackground,
  },
  countryValue: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.textPrimary,
  },
  countryPlaceholder: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.textMuted,
  },
  formError: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.danger,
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
