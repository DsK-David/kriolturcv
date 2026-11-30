import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from '../auth/tokenStorage';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api';
const TIMEOUT_MS = 15000;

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
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
};

let refreshPromise: Promise<boolean> | null = null;

const sessionExpiredListeners = new Set<() => void>();

/** Fires when the stored session can no longer be renewed. Returns the unsubscribe. */
export function onSessionExpired(listener: () => void) {
  sessionExpiredListeners.add(listener);
  return () => {
    sessionExpiredListeners.delete(listener);
  };
}

async function endSession() {
  await clearTokens();
  sessionExpiredListeners.forEach((listener) => listener());
}

async function rawRequest(path: string, options: RequestOptions, accessToken: string | null) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') ?? '';
    const data = contentType.includes('application/json') ? await response.json() : undefined;

    return { response, data };
  } finally {
    clearTimeout(timeoutId);
  }
}

async function refreshSession(): Promise<boolean> {
  const storedRefreshToken = await getRefreshToken();
  if (!storedRefreshToken) {
    await endSession();
    return false;
  }

  const { response, data } = await rawRequest(
    '/auth/refresh-token',
    { method: 'POST', body: { refreshToken: storedRefreshToken } },
    null
  );

  if (!response.ok) {
    // Only a rejected token ends the session — a server error is temporary.
    if (response.status === 401 || response.status === 403) {
      await endSession();
    }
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
