import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setLanguage } from '@/i18n';
import { languageSettingsToApp, readPersistedLanguage } from '@/lib/academySettings';

const LangContext = createContext({
  lang: 'en',
  dir: 'ltr',
  toggle: () => {},
  set: () => {},
  applyFromSettings: () => {},
});

export const LangProvider = ({ children }) => {
  const persisted = readPersistedLanguage();
  const [lang, setLang] = useState(
    () => persisted?.lang || localStorage.getItem('mas_lang') || 'en'
  );
  const [direction, setDirection] = useState(
    () => persisted?.direction || (lang === 'ar' ? 'rtl' : 'ltr')
  );

  useEffect(() => {
    setLanguage(lang, direction);
    localStorage.setItem('mas_lang', lang);
  }, [lang, direction]);

  const applyFromSettings = useCallback((languageSettings) => {
    const next = languageSettingsToApp(languageSettings);
    setLang(next.lang);
    setDirection(next.direction);
  }, []);

  const toggle = () =>
    setLang((prev) => {
      const next = prev === 'en' ? 'ar' : 'en';
      setDirection(next === 'ar' ? 'rtl' : 'ltr');
      return next;
    });
  const set = (l) => {
    setLang(l);
    setDirection(l === 'ar' ? 'rtl' : 'ltr');
  };

  return (
    <LangContext.Provider value={{ lang, toggle, set, dir: direction, applyFromSettings }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLang = () => useContext(LangContext);
