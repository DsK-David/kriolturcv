export interface TouristPlace {
  id: number;
  name: string;
  island: string;
  category: string;
  latitude: number;
  longitude: number;
  description: string;
  image_url: string;
  likes: number;
  rating: number;
  review_count: number;
  opening_hours: string | null;
  entry_price: string | null;
  interest_tags: string | string[] | null;
  [key: string]: unknown;
}

export interface PlaceFilters {
  island?: string;
  category?: string;
  search?: string;
}
