import { useEffect, useRef } from 'react';
import useSWR from 'swr';
import { api } from '@/lib/api';
import { useLang } from '@/contexts/LangContext';

/** Loads saved academy settings on startup and applies language/direction. */
export function SettingsBootstrap() {
  const { applyFromSettings } = useLang();
  const { data } = useSWR('settings', api.settings);
  const lastApplied = useRef('');

  useEffect(() => {
    if (!data?.language) return;
    const key = JSON.stringify(data.language);
    if (key === lastApplied.current) return;
    applyFromSettings(data.language);
    lastApplied.current = key;
  }, [data?.language, applyFromSettings]);

  return null;
}
