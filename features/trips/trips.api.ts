import { apiRequest } from '../../api/client';
import type { TripDetail, TripSummary } from './trips.types';

// Itineraries are private: every call needs the logged-in user's token (apiRequest default).

export function fetchTrips() {
  return apiRequest<{ trips: TripSummary[] }>('/trips');
}

export function createTrip(input: { title: string; days: number; startDate?: string | null }) {
  return apiRequest<TripDetail>('/trips', { method: 'POST', body: input });
}

export function fetchTrip(id: number) {
  return apiRequest<TripDetail>(`/trips/${id}`);
}

export function renameTrip(id: number, title: string) {
  return apiRequest<TripDetail>(`/trips/${id}`, { method: 'PATCH', body: { title } });
}

export function deleteTrip(id: number) {
  return apiRequest<void>(`/trips/${id}`, { method: 'DELETE' });
}

export function addDay(tripId: number) {
  return apiRequest<TripDetail>(`/trips/${tripId}/days`, { method: 'POST' });
}

export function removeDay(tripId: number, dayId: number) {
  return apiRequest<TripDetail>(`/trips/${tripId}/days/${dayId}`, { method: 'DELETE' });
}

export function addStop(tripId: number, dayId: number, placeId: number) {
  return apiRequest<TripDetail>(`/trips/${tripId}/days/${dayId}/stops`, { method: 'POST', body: { placeId } });
}

export function reorderStops(tripId: number, dayId: number, stopIds: number[]) {
  return apiRequest<TripDetail>(`/trips/${tripId}/days/${dayId}/stops/order`, { method: 'PUT', body: { stopIds } });
}

export function removeStop(tripId: number, stopId: number) {
  return apiRequest<TripDetail>(`/trips/${tripId}/stops/${stopId}`, { method: 'DELETE' });
}
