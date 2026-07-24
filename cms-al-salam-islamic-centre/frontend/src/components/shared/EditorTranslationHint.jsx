import React from 'react';
import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';

export function EditorTranslationHint() {
  const { t } = useTranslation();
  return (
    <p className="flex items-start gap-2 text-xs text-[var(--ink-muted)] bg-[var(--surface-container-low)]/60 rounded-lg px-3 py-2">
      <Languages size={14} className="shrink-0 mt-0.5 text-[var(--accent-blue)]" />
      {t('editor.translationNote')}
    </p>
  );
}
