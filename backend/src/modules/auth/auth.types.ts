export interface User {
  id: number;
  email: string;
  phone: string | null;
  phone_country_code: string | null;
  password_hash: string;
  name: string;
  country: string | null;
  avatar_url: string | null;
  email_verified_at: Date | null;
  phone_verified_at: Date | null;
  expo_push_token: string | null;
  role: "user" | "admin";
  blocked_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface RefreshTokenRow {
  id: number;
  user_id: number;
  token_hash: string;
  expires_at: Date;
  revoked: boolean;
  used_at: Date | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/** The shape every successful-login-style response returns for `user`. */
export function toPublicUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    phoneCountryCode: user.phone_country_code,
    phoneNumber: user.phone,
    avatar: user.avatar_url,
    avatarUrl: user.avatar_url,
    role: user.role,
  };
}
