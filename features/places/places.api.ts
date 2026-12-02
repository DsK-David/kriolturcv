import { apiRequest } from '../../api/client';
import type { Place, PlaceDetail } from './places.types';

// MySQL DECIMAL columns (rating, latitude, longitude) come back as strings
// over the wire — mysql2/knex don't coerce them.
type RawPlaceDetail = Omit<PlaceDetail, 'rating' | 'latitude' | 'longitude'> & {
  rating: string | number;
  latitude: string | number;
  longitude: string | number;
};

function normalizePlace(raw: RawPlaceDetail): PlaceDetail {
  return {
    ...raw,
    rating: Number(raw.rating),
    latitude: Number(raw.latitude),
    longitude: Number(raw.longitude),
  };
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

/** Filters by the real `category` column — not a text match, so it's exact regardless of place naming. */
export async function searchPlacesByCategory(category: string): Promise<PlaceDetail[]> {
  const result = await apiRequest<{ places: RawPlaceDetail[] }>(
    `/places?category=${encodeURIComponent(category)}`,
    { auth: false }
  );
  return result.places.map(normalizePlace);
}

/** Every place, for the map — `/places` defaults to 50/page, so this asks for the backend's own max (100). */
export async function fetchAllPlaces(): Promise<PlaceDetail[]> {
  const result = await apiRequest<{ places: RawPlaceDetail[] }>('/places?limit=100', { auth: false });
  return result.places.map(normalizePlace);
}

export async function fetchLikedPlaces(): Promise<PlaceDetail[]> {
  const result = await apiRequest<{ likes: { places: RawPlaceDetail[] } }>('/places/user/interactions');
  return result.likes.places.map(normalizePlace);
}

export function checkLike(id: number): Promise<{ liked: boolean }> {
  return apiRequest<{ liked: boolean }>(`/places/${id}/like/check`);
}

export function toggleLike(id: number): Promise<{ liked: boolean; likes: number }> {
  return apiRequest<{ liked: boolean; likes: number }>(`/places/${id}/like`, { method: 'POST' });
}

export type { Place, PlaceDetail };
