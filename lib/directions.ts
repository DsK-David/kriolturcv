import { Linking, Platform } from 'react-native';

/** Hands the route over to the phone's own maps app. */
export function openDirections(latitude: number, longitude: number) {
  const destination = `${latitude},${longitude}`;
  const url =
    Platform.OS === 'ios'
      ? `http://maps.apple.com/?daddr=${destination}`
      : `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  return Linking.openURL(url);
}
