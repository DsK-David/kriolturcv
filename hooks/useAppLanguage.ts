import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import i18n from '../i18n';
import { detectDeviceLanguage, SUPPORTED_LANGUAGES, type SupportedLanguage } from '../i18n/detectLocale';

const STORAGE_KEY = 'user-language';

type AppLanguageState = {
  /** True once AsyncStorage has been checked for a previously saved language. */
  isReady: boolean;
  /** True once the user has confirmed a language (persisted, not just pre-selected). */
  hasSelectedLanguage: boolean;
  language: SupportedLanguage;
  setLanguage: (language: SupportedLanguage) => void;
};

export function useAppLanguage(): AppLanguageState {
  const [isReady, setIsReady] = useState(false);
  const [hasSelectedLanguage, setHasSelectedLanguage] = useState(false);
  const [language, setLanguageState] = useState<SupportedLanguage>(detectDeviceLanguage);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored && SUPPORTED_LANGUAGES.includes(stored as SupportedLanguage)) {
        const storedLanguage = stored as SupportedLanguage;
        i18n.changeLanguage(storedLanguage);
        setLanguageState(storedLanguage);
        setHasSelectedLanguage(true);
      }
      setIsReady(true);
    });
  }, []);

  function setLanguage(nextLanguage: SupportedLanguage) {
    i18n.changeLanguage(nextLanguage);
    setLanguageState(nextLanguage);
    setHasSelectedLanguage(true);
    AsyncStorage.setItem(STORAGE_KEY, nextLanguage);
  }

  return { isReady, hasSelectedLanguage, language, setLanguage };
}
