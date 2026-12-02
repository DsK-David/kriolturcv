export interface UserAccountFields {
  id: number;
  email: string;
  phone: string | null;
  name: string;
  avatar_url: string | null;
  email_verified_at: Date | null;
  phone_verified_at: Date | null;
  created_at: Date;
}

export interface UserProfileStats {
  user_id: number;
  places_visited: number;
  favorite_count: number;
  reviews_count: number;
  member_since: string;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  avatarUrl?: string;
}
