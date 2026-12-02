import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ApiError } from '../../api/client';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useSignupViewModel(
  onSignup: (input: { name: string; email: string; country: string; password: string }) => Promise<void>
) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit() {
    if (name.trim().length < 2) {
      setError(t('auth.errors.nameRequired'));
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setError(t('auth.errors.invalidEmail'));
      return;
    }
    if (!country) {
      setError(t('auth.errors.countryRequired'));
      return;
    }
    if (password.length < 8) {
      setError(t('auth.errors.passwordTooShort'));
      return;
    }
    if (password !== confirmPassword) {
      setError(t('auth.errors.passwordMismatch'));
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onSignup({ name: name.trim(), email: email.trim().toLowerCase(), country, password });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t('auth.errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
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
  };
}
