import { apiRequest } from '../../api/client';
import type { GuideRecord } from './guides.types';

export type GuideFilters = {
  island: string | null;
  verifiedOnly: boolean;
};

export function fetchGuides(filters: GuideFilters) {
  const params = new URLSearchParams({ sortBy: 'rating', limit: '50' });
  if (filters.island) params.set('island', filters.island);
  if (filters.verifiedOnly) params.set('verified', 'true');
  return apiRequest<{ guides: GuideRecord[] }>(`/guides?${params.toString()}`, { auth: false });
}

export function fetchGuide(id: number) {
  return apiRequest<GuideRecord>(`/guides/${id}`, { auth: false });
}
