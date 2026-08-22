import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import fr from './locales/fr.json';
import ptPT from './locales/pt-PT.json';

// Every new string in the app should be added here and read through `t()`,
// except content that must always render in Kriolu regardless of the
// selected language — see `content/kriolu.ts` for that.
i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fr: { translation: fr },
    'pt-PT': { translation: ptPT },
  },
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
