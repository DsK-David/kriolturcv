import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { clearTokens, getAccessToken, saveTokens, getRefreshToken } from '../../auth/tokenStorage';
import * as authApi from './auth.api';
import type { AuthUser } from './auth.api';

const USER_STORAGE_KEY = 'kriolturcv-auth-user';

type AuthState = {
  isReady: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
  register: (input: { name: string; email: string; country: string; password: string }) => Promise<void>;
  login: (input: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
};

/**
 * The app's session ViewModel — not tied to one screen, shared across the
 * whole app (App.tsx owns it and passes `login`/`register` down as props).
 * `auth/tokenStorage.ts` stays outside this feature: `api/client.ts` (every
 * feature's HTTP layer) depends on it for the refresh-token flow, so it's
 * genuinely shared infrastructure, not an auth-feature concern.
 */
export function useAuth(): AuthState {
  const [isReady, setIsReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    (async () => {
      const [accessToken, storedUser] = await Promise.all([
        getAccessToken(),
        AsyncStorage.getItem(USER_STORAGE_KEY),
      ]);
      if (accessToken && storedUser) {
        setUser(JSON.parse(storedUser));
      }
      setIsReady(true);
    })();
  }, []);

  async function persistSession(authUser: AuthUser, accessToken: string, refreshToken: string) {
    await Promise.all([
      saveTokens({ accessToken, refreshToken }),
      AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(authUser)),
    ]);
    setUser(authUser);
  }

  async function register(input: { name: string; email: string; country: string; password: string }) {
    const result = await authApi.register(input);
    await persistSession(result.user, result.accessToken, result.refreshToken);
  }

  async function login(input: { email: string; password: string }) {
    const result = await authApi.login(input);
    await persistSession(result.user, result.accessToken, result.refreshToken);
  }

  async function logout() {
    const refreshToken = await getRefreshToken();
    if (refreshToken) {
      await authApi.logout(refreshToken).catch(() => undefined);
    }
    await Promise.all([clearTokens(), AsyncStorage.removeItem(USER_STORAGE_KEY)]);
    setUser(null);
  }

  return { isReady, isAuthenticated: user !== null, user, register, login, logout };
}
