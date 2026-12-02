import { apiRequest } from '../../api/client';
import type { Coordinate, Route, TransportProfile } from './directions.types';

export function fetchRoute(origin: Coordinate, destination: Coordinate, profile: TransportProfile): Promise<Route> {
  const params = new URLSearchParams({
    originLat: String(origin.latitude),
    originLng: String(origin.longitude),
    destLat: String(destination.latitude),
    destLng: String(destination.longitude),
    profile,
  });
  return apiRequest<Route>(`/directions?${params.toString()}`, { auth: false });
}
