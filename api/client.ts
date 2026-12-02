import Constants from 'expo-constants';

import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '../auth/tokenStorage';

const BACKEND_PORT = 3000;

/**
 * `EXPO_PUBLIC_API_URL` is for a real deployed backend (staging/production) —
 * set it and it wins outright. Without it, we're in local dev: `localhost`
 * only resolves to the Mac itself on web/simulator, not on a physical phone,
 * and hardcoding the Mac's LAN IP goes stale the moment DHCP reassigns it
 * (exactly what kept breaking here). Metro's own `hostUri` is the address
 * the phone just used to load this bundle, so it's always the right one —
 * deriving from it means dev "just works" regardless of what network you're on.
 */
function resolveBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0];
  if (host) {
    return `http://${host}:${BACKEND_PORT}/api`;
  }

  return `http://localhost:${BACKEND_PORT}/api`;
}

const BASE_URL = resolveBaseUrl();

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, message: string, body: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
};

let refreshPromise: Promise<boolean> | null = null;

async function rawRequest(path: string, options: RequestOptions, accessToken: string | null) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const contentType = response.headers.get('content-type') ?? '';
  const data = contentType.includes('application/json') ? await response.json() : undefined;

  return { response, data };
}

async function refreshSession(): Promise<boolean> {
  const storedRefreshToken = await getRefreshToken();
  if (!storedRefreshToken) {
    return false;
  }

  const { response, data } = await rawRequest(
    '/auth/refresh-token',
    { method: 'POST', body: { refreshToken: storedRefreshToken } },
    null
  );

  if (!response.ok) {
    await clearTokens();
    return false;
  }

  await saveTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
  return true;
}

/**
 * Fetch wrapper that attaches the stored access token and retries once
 * through a refresh-token exchange on a 401 before giving up.
 */
export async function apiRequest<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const useAuth = options.auth ?? true;
  const accessToken = useAuth ? await getAccessToken() : null;

  let { response, data } = await rawRequest(path, options, accessToken);

  if (response.status === 401 && useAuth) {
    refreshPromise ??= refreshSession().finally(() => {
      refreshPromise = null;
    });
    const refreshed = await refreshPromise;

    if (refreshed) {
      const retryToken = await getAccessToken();
      ({ response, data } = await rawRequest(path, options, retryToken));
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, data?.message ?? data?.error ?? 'Request failed', data);
  }

  return data as T;
}
