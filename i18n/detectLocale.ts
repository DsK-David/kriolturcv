import * as Localization from 'expo-localization';

export type SupportedLanguage = 'en' | 'fr' | 'pt-PT';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = ['en', 'fr', 'pt-PT'];

const DEFAULT_LANGUAGE: SupportedLanguage = 'en';

/** Maps the device's locale to one of the app's supported languages, defaulting to English. */
export function detectDeviceLanguage(): SupportedLanguage {
  const deviceLanguageCode = Localization.getLocales()[0]?.languageCode;

  switch (deviceLanguageCode) {
    case 'fr':
      return 'fr';
    case 'pt':
      return 'pt-PT';
    default:
      return DEFAULT_LANGUAGE;
  }
}
