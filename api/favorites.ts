import { apiRequest } from './client';
import { normalizePlace, type PlaceDetail, type RawPlaceDetail } from './places';

export async function fetchFavorites(): Promise<PlaceDetail[]> {
  const result = await apiRequest<{ favorites: RawPlaceDetail[] }>('/favorites');
  return result.favorites.map(normalizePlace);
}

export function checkFavorite(placeId: number): Promise<{ favorited: boolean }> {
  return apiRequest<{ favorited: boolean }>(`/favorites/check/${placeId}`);
}

export function toggleFavorite(placeId: number): Promise<{ favorited: boolean }> {
  return apiRequest<{ favorited: boolean }>('/favorites/toggle', { method: 'POST', body: { placeId } });
}
