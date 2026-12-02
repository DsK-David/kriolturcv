import { apiRequest } from '../../api/client';

export type AuthUser = {
  id: number;
  email: string;
  name: string;
  country?: string | null;
};

type AuthResponse = {
  message: string;
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
};

export function register(input: { name: string; email: string; country: string; password: string }) {
  return apiRequest<AuthResponse>('/auth/register', { method: 'POST', body: input, auth: false });
}

export function login(input: { email: string; password: string }) {
  return apiRequest<AuthResponse>('/auth/login', { method: 'POST', body: input, auth: false });
}

export function logout(refreshToken: string) {
  return apiRequest<{ message: string }>('/auth/logout', { method: 'POST', body: { refreshToken } });
}
