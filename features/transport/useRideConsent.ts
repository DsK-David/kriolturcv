import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'transport.nhaterra.consent.v1';

/**
 * Asking Nha Terra for a price means sending it an approximate origin and
 * destination. The first time, the user starts that on purpose (tapping "See
 * price" next to the explanation); afterwards the price loads by itself.
 * `accepted` is null until storage answers, so the UI never flashes the wrong state.
 */
export function useRideConsent() {
  const [accepted, setAccepted] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => setAccepted(value === 'true'))
      .catch(() => setAccepted(false));
  }, []);

  const accept = useCallback(async () => {
    setAccepted(true);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Not persisting only means asking again next time.
    }
  }, []);

  return { accepted, accept };
}
