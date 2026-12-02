import { Linking, Platform } from 'react-native';

import type { Coordinate, TransportProfile } from './directions.types';

const APPLE_MODE: Record<TransportProfile, string> = { foot: 'w', car: 'd', bike: 'b' };
const GOOGLE_NAV_MODE: Record<TransportProfile, string> = { foot: 'w', car: 'd', bike: 'b' };
const WEB_MODE: Record<TransportProfile, string> = { foot: 'walking', car: 'driving', bike: 'bicycling' };

/**
 * Hands off to the device's own navigation — live GPS, rerouting, voice —
 * which is the part of "zero falhas" no homemade routing can honestly match.
 * Tries the native app first, falls back to a plain web URL that opens in
 * any browser if it's not installed, so this step always has somewhere to go.
 */
export async function openInMaps(destination: Coordinate, profile: TransportProfile, label?: string): Promise<void> {
  const dest = `${destination.latitude},${destination.longitude}`;

  if (Platform.OS === 'ios') {
    const query = label ? `&q=${encodeURIComponent(label)}` : '';
    const url = `http://maps.apple.com/?daddr=${dest}&dirflg=${APPLE_MODE[profile]}${query}`;
    if (await Linking.canOpenURL(url)) {
      await Linking.openURL(url);
      return;
    }
  }

  if (Platform.OS === 'android') {
    const url = `google.navigation:q=${dest}&mode=${GOOGLE_NAV_MODE[profile]}`;
    if (await Linking.canOpenURL(url)) {
      await Linking.openURL(url);
      return;
    }
  }

  const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${dest}&travelmode=${WEB_MODE[profile]}`;
  await Linking.openURL(webUrl);
}
