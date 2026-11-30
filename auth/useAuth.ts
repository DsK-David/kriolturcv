import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import * as authApi from '../api/auth';
import type { AuthUser } from '../api/auth';
import { onSessionExpired } from '../api/client';
import { clearTokens, getAccessToken, saveTokens, getRefreshToken } from './tokenStorage';

const USER_STORAGE_KEY = 'kriolturcv-auth-user';

type AuthState = {
  isReady: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
  register: (input: { name: string; email: string; country: string; password: string }) => Promise<void>;
  login: (input: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
};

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

  // An expired session sends the app back to the login screen.
  useEffect(
    () =>
      onSessionExpired(() => {
        AsyncStorage.removeItem(USER_STORAGE_KEY);
        setUser(null);
      }),
    []
  );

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
