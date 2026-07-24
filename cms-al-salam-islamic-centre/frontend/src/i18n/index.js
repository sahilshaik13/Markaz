import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './en.json';
import ar from './ar.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, ar: { translation: ar } },
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'mas_lang',
    },
  });

export const setLanguage = (lang, direction) => {
  i18n.changeLanguage(lang);
  document.documentElement.lang = lang;
  const resolvedDir = direction || (lang === 'ar' ? 'rtl' : 'ltr');
  document.documentElement.dir = resolvedDir;
};

// initialise direction on load
document.documentElement.lang = i18n.language || 'en';
document.documentElement.dir = (i18n.language || 'en') === 'ar' ? 'rtl' : 'ltr';

export default i18n;
