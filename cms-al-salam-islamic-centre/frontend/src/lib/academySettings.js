const STORAGE_KEY = 'cms_mock_store_v1';

export function languageSettingsToApp(language) {
  if (!language) return { lang: 'en', direction: 'ltr' };
  return {
    lang: language.primary === 'Arabic' ? 'ar' : 'en',
    direction: language.direction === 'RTL' ? 'rtl' : 'ltr',
  };
}

export function readPersistedLanguage() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    return languageSettingsToApp(saved?.settings?.language);
  } catch {
    return null;
  }
}

export function readPersistedAcademyDefaults() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    return saved?.settings?.academy_defaults || null;
  } catch {
    return null;
  }
}
