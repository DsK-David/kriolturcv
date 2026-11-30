import { apiRequest } from './client';

export type PlaceDetail = {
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
  opening_hours: string | null;
  entry_price: string | null;
};

// MySQL DECIMAL columns (rating, latitude, longitude) come back as strings
// over the wire — same coercion `buildFeed` already does for the feed's
// summary shape.
export type RawPlaceDetail = Omit<PlaceDetail, 'rating' | 'latitude' | 'longitude'> & {
  rating: string | number;
  latitude: string | number;
  longitude: string | number;
};

export function normalizePlace(raw: RawPlaceDetail): PlaceDetail {
  return {
    ...raw,
    rating: Number(raw.rating),
    latitude: Number(raw.latitude),
    longitude: Number(raw.longitude),
  };
}

/** Every place in the archipelago (the API caps a page at 100). */
export async function fetchAllPlaces(): Promise<PlaceDetail[]> {
  const result = await apiRequest<{ places: RawPlaceDetail[] }>('/places?limit=100', { auth: false });
  return result.places.map(normalizePlace);
}

export async function fetchPlaceById(id: number): Promise<PlaceDetail> {
  const raw = await apiRequest<RawPlaceDetail>(`/places/${id}`, { auth: false });
  return normalizePlace(raw);
}

export async function fetchPlacesByIsland(island: string): Promise<PlaceDetail[]> {
  const result = await apiRequest<{ places: RawPlaceDetail[] }>(
    `/places?island=${encodeURIComponent(island)}`,
    { auth: false }
  );
  return result.places.map(normalizePlace);
}

export async function searchPlaces(query: string): Promise<PlaceDetail[]> {
  const result = await apiRequest<{ places: RawPlaceDetail[] }>(
    `/places?search=${encodeURIComponent(query)}`,
    { auth: false }
  );
  return result.places.map(normalizePlace);
}

export function checkLike(id: number): Promise<{ liked: boolean }> {
  return apiRequest<{ liked: boolean }>(`/places/${id}/like/check`);
}

export function toggleLike(id: number): Promise<{ liked: boolean; likes: number }> {
  return apiRequest<{ liked: boolean; likes: number }>(`/places/${id}/like`, { method: 'POST' });
}
