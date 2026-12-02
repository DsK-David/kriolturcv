import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';

export type UserCoordinate = { latitude: number; longitude: number };

const WATCH_OPTIONS: Location.LocationOptions = {
  accuracy: Location.Accuracy.BestForNavigation,
  timeInterval: 3000,
  distanceInterval: 10,
};

// Anything implying a faster speed than this is GPS noise (a reading
// "jumping" across a building, common indoors/under cover), not real
// movement — adapted from krioltur's filterGpsReading (CORRECOES_BUGS.md),
// which found this exact failure mode during real on-foot/on-road testing.
const MAX_PLAUSIBLE_SPEED_MPS = 40; // ~144 km/h
const DEFAULT_ACCURACY_METERS = 20;
const MIN_SMOOTHING_WEIGHT = 0.15;
const MAX_SMOOTHING_WEIGHT = 0.85;

type RawReading = { coordinate: UserCoordinate; timestampMs: number };

function haversineMeters(a: UserCoordinate, b: UserCoordinate): number {
  const earthRadiusMeters = 6_371_000;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const lat1 = (a.latitude * Math.PI) / 180;
  const lat2 = (b.latitude * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * earthRadiusMeters * Math.asin(Math.sqrt(h));
}

/** True when the jump from `previous` to `next` implies impossible speed — reject it, keep the last good fix. */
function isImplausibleJump(previous: RawReading, next: RawReading): boolean {
  const elapsedSeconds = (next.timestampMs - previous.timestampMs) / 1000;
  if (elapsedSeconds <= 0) return true;
  const impliedSpeed = haversineMeters(previous.coordinate, next.coordinate) / elapsedSeconds;
  return impliedSpeed > MAX_PLAUSIBLE_SPEED_MPS;
}

/**
 * Exponential smoothing weighted by reported accuracy — a precise fix moves
 * the displayed position most of the way to itself, a noisy one only
 * nudges it, so the marker doesn't visibly jitter between good and bad
 * readings. Same idea as krioltur's accuracy-weighted smoothing.
 */
function smoothCoordinate(previous: UserCoordinate | null, next: UserCoordinate, accuracyMeters: number | null): UserCoordinate {
  if (!previous) return next;
  const accuracy = accuracyMeters ?? DEFAULT_ACCURACY_METERS;
  const weight = Math.min(MAX_SMOOTHING_WEIGHT, Math.max(MIN_SMOOTHING_WEIGHT, DEFAULT_ACCURACY_METERS / accuracy));
  return {
    latitude: previous.latitude + weight * (next.latitude - previous.latitude),
    longitude: previous.longitude + weight * (next.longitude - previous.longitude),
  };
}

/**
 * Continuous location, not a one-shot `getCurrentPositionAsync` — "ir até"
 * needs a live position to draw the route from and to detect drift off the
 * drawn path (see MapScreen), not a single stale reading from when the
 * screen opened.
 */
export function useUserLocation() {
  const [location, setLocation] = useState<UserCoordinate | null>(null);
  const [heading, setHeading] = useState<number | null>(null);
  const [speedMetersPerSecond, setSpeedMetersPerSecond] = useState<number | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const lastRawReading = useRef<RawReading | null>(null);
  const lastSmoothed = useRef<UserCoordinate | null>(null);

  useEffect(() => {
    let subscription: Location.LocationSubscription | null = null;
    let cancelled = false;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (cancelled) return;

      if (status !== 'granted') {
        setPermissionDenied(true);
        return;
      }

      // The map opens (and its intro zoom plays) as soon as there is *any*
      // position: the device's last known one is instant, the live watch
      // below takes a few seconds for its first accurate fix and then takes over.
      Location.getLastKnownPositionAsync()
        .then((last) => {
          if (!last || cancelled) return;
          setLocation((current) => current ?? { latitude: last.coords.latitude, longitude: last.coords.longitude });
        })
        .catch(() => undefined);

      subscription = await Location.watchPositionAsync(WATCH_OPTIONS, (position) => {
        const raw: RawReading = {
          coordinate: { latitude: position.coords.latitude, longitude: position.coords.longitude },
          timestampMs: position.timestamp,
        };

        if (lastRawReading.current && isImplausibleJump(lastRawReading.current, raw)) {
          return;
        }
        lastRawReading.current = raw;

        const smoothed = smoothCoordinate(lastSmoothed.current, raw.coordinate, position.coords.accuracy);
        lastSmoothed.current = smoothed;

        setLocation(smoothed);
        setHeading(position.coords.heading ?? null);
        setSpeedMetersPerSecond(position.coords.speed ?? null);
      });
    })();

    return () => {
      cancelled = true;
      // Without this, the GPS watch keeps running after you leave the map
      // screen — a battery drain and a "zero falhas" failure in its own right.
      subscription?.remove();
    };
  }, []);

  return { location, heading, speedMetersPerSecond, permissionDenied };
}
