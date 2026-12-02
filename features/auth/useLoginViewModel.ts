import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ApiError } from '../../api/client';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useLoginViewModel(onLogin: (input: { email: string; password: string }) => Promise<void>) {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit() {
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

  return { email, setEmail, password, setPassword, error, isSubmitting, submit };
}
