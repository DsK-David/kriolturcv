import { apiRequest } from './client';

export type Guide = {
  id: number;
  name: string;
  avatar: string;
  bio: string | null;
  rating: number;
  review_count: number;
  phone: string;
  specialties: string[];
  languages: string[];
  island: string;
  hourly_rate: string;
  availability: 'available' | 'busy' | 'offline';
  verified: boolean;
};

type RawGuide = Omit<Guide, 'rating'> & { rating: string | number };

export async function fetchGuides(): Promise<Guide[]> {
  const result = await apiRequest<{ guides: RawGuide[] }>('/guides?limit=100', { auth: false });
  return result.guides.map((guide) => ({ ...guide, rating: Number(guide.rating) }));
}
