import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import hi from './locales/hi.json';
import gu from './locales/gu.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      gu: { translation: gu },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'hi', 'gu'],
    detection: {
      // Look in localStorage first, then browser
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'aw_lang',
      cacheUserLanguage: true,
    },
    interpolation: {
      escapeValue: false, // React already escapes
    },
  });

export default i18n;
