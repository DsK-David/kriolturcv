import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import type { OnboardingSelections } from '../types/onboarding';

const STORAGE_KEY = 'onboarding-selections';

const EMPTY_SELECTIONS: OnboardingSelections = { interests: [], islands: null };

type OnboardingState = {
  isReady: boolean;
  hasCompletedOnboarding: boolean;
  selections: OnboardingSelections;
  complete: (selections: OnboardingSelections) => void;
};

export function useOnboardingSelections(): OnboardingState {
  const [isReady, setIsReady] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [selections, setSelections] = useState<OnboardingSelections>(EMPTY_SELECTIONS);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored) {
        setSelections(JSON.parse(stored));
        setHasCompletedOnboarding(true);
      }
      setIsReady(true);
    });
  }, []);

  function complete(next: OnboardingSelections) {
    setSelections(next);
    setHasCompletedOnboarding(true);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  return { isReady, hasCompletedOnboarding, selections, complete };
}
