export type GuideAvailability = 'available' | 'busy' | 'offline';

/** One guide as GET /guides returns it. `rating` may arrive as a string (MySQL DECIMAL): use `Number()`. */
export type GuideRecord = {
  id: number;
  name: string;
  avatar: string;
  rating: number | string;
  review_count: number;
  phone: string;
  specialties: string[];
  languages: string[];
  island: string;
  hourly_rate: string;
  availability: GuideAvailability;
  verified: boolean;
};

/** Islands the backend accepts for a guide (the `island` enum in the guides table). */
export const GUIDE_ISLANDS = [
  'Santiago',
  'Sal',
  'Fogo',
  'Boa Vista',
  'São Vicente',
  'Santo Antão',
  'Maio',
  'Brava',
  'São Nicolau',
] as const;
