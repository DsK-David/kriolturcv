import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Linking } from 'react-native';

import type { Coordinate } from '../directions/directions.types';

/** Port where the Nha Terra project's Metro runs during development (`expo start --port 8082`). */
const DEV_PORT = process.env.EXPO_PUBLIC_NHATERRA_DEV_PORT || '8082';

/**
 * Where the Nha Terra app lives, in order of precedence:
 * 1. `EXPO_PUBLIC_NHATERRA_LINK_BASE` when set (always wins).
 * 2. Inside Expo Go: custom schemes are ignored there — Expo Go only owns
 *    `exp://` — so we point at the Nha Terra Metro on the same machine, taking
 *    the host from the Metro that served *this* bundle (same trick as
 *    api/client.ts: it follows the Mac's IP without any manual setting).
 * 3. Real builds: the app's own scheme, `nhaterra://`.
 * The path and query appended below are identical in all three cases.
 */
function resolveLinkBase(): string {
  if (process.env.EXPO_PUBLIC_NHATERRA_LINK_BASE) return process.env.EXPO_PUBLIC_NHATERRA_LINK_BASE;

  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    const host = Constants.expoConfig?.hostUri?.split(':')[0];
    if (host) return `exp://${host}:${DEV_PORT}/--/`;
  }

  return 'nhaterra://';
}

/** Dev switch to exercise the "not installed" sheet without uninstalling anything. */
const FORCE_MISSING = process.env.EXPO_PUBLIC_NHATERRA_FORCE_STATE === 'missing';

export const NHATERRA_IOS_URL = process.env.EXPO_PUBLIC_NHATERRA_IOS_URL || '';
export const NHATERRA_ANDROID_URL = process.env.EXPO_PUBLIC_NHATERRA_ANDROID_URL || '';

export type HandoffResult = 'opened' | 'not-installed';

/** Random id for attribution only (not a user id, not a quote id, not a secret). */
function newRef(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Contract v1 with Nha Terra (see docs/feature/nhaterra-ride-request.md):
 * the pickup is "wherever the user is" (`oAtual=1`: Nha Terra reads its own
 * GPS and labels it in its own language), the destination travels as exact
 * coordinates because this link never leaves the device. It only pre-fills the
 * request screen — the user confirms inside Nha Terra.
 */
export function buildRideLink(destination: Coordinate, destinationName: string): string {
  const params = new URLSearchParams({
    v: '1',
    servico: 'PESSOAS',
    oAtual: '1',
    dLat: String(destination.latitude),
    dLng: String(destination.longitude),
    dNome: destinationName.slice(0, 80),
    origem: 'krioltur',
    ref: newRef(),
  });
  return `${resolveLinkBase()}pedido/novo?${params.toString()}`;
}

/**
 * Tries to open Nha Terra directly instead of asking `canOpenURL` first: that
 * check needs per-platform declarations (iOS LSApplicationQueriesSchemes,
 * Android 11+ <queries>) and can say "no" for an installed app. `openURL`
 * rejects when nothing handles the link, which is exactly the signal we need.
 */
export async function openNhaTerra(destination: Coordinate, destinationName: string): Promise<HandoffResult> {
  if (FORCE_MISSING) return 'not-installed';
  try {
    await Linking.openURL(buildRideLink(destination, destinationName));
    return 'opened';
  } catch {
    return 'not-installed';
  }
}
