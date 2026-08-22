import { apiRequest } from './client';

export type IslandRecord = {
  id: number;
  name: string;
  main_town: string;
  photo_url: string | null;
  featured: 0 | 1;
};

export function fetchIslands() {
  return apiRequest<{ islands: IslandRecord[] }>('/islands');
}
