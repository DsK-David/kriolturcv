import { apiRequest } from '../../api/client';
import type { Coordinate, RideQuote } from './transport.types';

/**
 * Price of a ride from `origin` to `destination` via Nha Terra, through our own
 * backend (the partner key never reaches the app). Public like /directions.
 */
export function fetchRideQuote(origin: Coordinate, destination: Coordinate): Promise<RideQuote> {
  return apiRequest<RideQuote>('/transport/quote', { method: 'POST', body: { origin, destination }, auth: false });
}
