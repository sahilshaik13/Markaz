import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen, ClipboardList, Layers } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { StatusPill } from '@/components/shared/Pills';

const TYPE_ICON = {
  course: BookOpen,
  chapter: Layers,
  lesson: ClipboardList,
};

/**
 * @param {object} props
 * @param {boolean} props.open
 * @param {(open: boolean) => void} props.onOpenChange
 * @param {{ key: string, type: 'course'|'chapter'|'lesson', label: string, status?: string, meta?: string }[]} props.items
 * @param {(result: { mode: 'all'|'selective', selectedKeys: string[] }) => void | Promise<void>} props.onConfirm
 * @param {boolean} [props.confirming]
 */
export function PublishScopeDialog({ open, onOpenChange, items = [], onConfirm, confirming = false }) {
  const { t } = useTranslation();
  const [mode, setMode] = useState('all');
  const [selectedKey, setSelectedKey] = useState('');

  const draftItems = useMemo(
    () => items.filter((item) => item && item.key && String(item.status || '') !== 'Published'),
    [items]
  );

  const listItems = draftItems.length ? draftItems : items;

  useEffect(() => {
    if (!open) return;
    setMode('all');
    setSelectedKey(draftItems[0]?.key || items[0]?.key || '');
  }, [open, draftItems, items]);

  const canConfirm =
    mode === 'all' || (mode === 'selective' && !!selectedKey && listItems.some((i) => i.key === selectedKey));

  const handleConfirm = async () => {
    if (!canConfirm || confirming) return;
    await onConfirm({
      mode,
      selectedKeys: mode === 'all' ? items.map((i) => i.key) : selectedKey ? [selectedKey] : [],
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 p-0 overflow-hidden border-[var(--outline)] bg-[var(--surface)] sm:rounded-2xl">
        <DialogHeader className="px-5 pt-5 pb-3 text-left space-y-1.5">
          <DialogTitle className="text-lg font-bold text-[var(--ink)]">
            {t('publishDialog.title')}
          </DialogTitle>
          <DialogDescription className="text-sm text-[var(--ink-muted)]">
            {t('publishDialog.subtitle')}
          </DialogDescription>
        </DialogHeader>

        <div className="px-5 pb-4 space-y-4">
          <RadioGroup
            value={mode}
            onValueChange={setMode}
            className="gap-2"
            aria-label={t('publishDialog.title')}
          >
            <label
              className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 cursor-pointer transition-colors ${
                mode === 'all'
                  ? 'border-[var(--brand-pink)] bg-[var(--brand-pink-tint)]/40'
                  : 'border-[var(--outline)] hover:border-[var(--outline-strong)]'
              }`}
            >
              <RadioGroupItem
                value="all"
                id="publish-mode-all"
                className="mt-0.5 border-[var(--brand-pink)] text-[var(--brand-pink)]"
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[var(--ink)]">
                  {t('publishDialog.publishAll')}
                </span>
                <span className="block text-xs text-[var(--ink-muted)] mt-0.5">
                  {t('publishDialog.publishAllHint', { count: items.length })}
                </span>
              </span>
            </label>

            <label
              className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 cursor-pointer transition-colors ${
                mode === 'selective'
                  ? 'border-[var(--brand-pink)] bg-[var(--brand-pink-tint)]/40'
                  : 'border-[var(--outline)] hover:border-[var(--outline-strong)]'
              }`}
            >
              <RadioGroupItem
                value="selective"
                id="publish-mode-selective"
                className="mt-0.5 border-[var(--brand-pink)] text-[var(--brand-pink)]"
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-[var(--ink)]">
                  {t('publishDialog.publishSelective')}
                </span>
                <span className="block text-xs text-[var(--ink-muted)] mt-0.5">
                  {t('publishDialog.publishSelectiveHint')}
                </span>
              </span>
            </label>
          </RadioGroup>

          {mode === 'selective' ? (
            <div className="rounded-xl border border-[var(--outline)] overflow-hidden">
              <div className="px-3 py-2 border-b border-[var(--outline)] bg-[var(--surface-container-low)]">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  {draftItems.length
                    ? t('publishDialog.selectItem')
                    : t('publishDialog.allAlreadyPublished')}
                </p>
              </div>
              <div className="max-h-52 overflow-y-auto overscroll-contain">
                {listItems.length === 0 ? (
                  <p className="px-3 py-6 text-center text-xs text-[var(--ink-muted)]">
                    {t('publishDialog.noItems')}
                  </p>
                ) : (
                  <RadioGroup
                    value={selectedKey}
                    onValueChange={setSelectedKey}
                    className="gap-0"
                  >
                    {listItems.map((item) => {
                      const Icon = TYPE_ICON[item.type] || BookOpen;
                      const typeLabel =
                        item.type === 'course'
                          ? t('publishDialog.typeCourse')
                          : item.type === 'chapter'
                            ? t('publishDialog.typeChapter')
                            : t('publishDialog.typeLesson');
                      const selected = selectedKey === item.key;
                      return (
                        <label
                          key={item.key}
                          className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer border-b border-[var(--outline)]/60 last:border-b-0 transition-colors ${
                            selected
                              ? 'bg-[var(--brand-pink-tint)]/35'
                              : 'hover:bg-[var(--surface-container-low)]/80'
                          }`}
                        >
                          <RadioGroupItem
                            value={item.key}
                            className="shrink-0 border-[var(--brand-pink)] text-[var(--brand-pink)]"
                          />
                          <span className="w-8 h-8 rounded-lg bg-[var(--surface-container-low)] flex items-center justify-center shrink-0 text-[var(--brand-sage)]">
                            <Icon size={14} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[10px] font-semibold uppercase tracking-wide text-[var(--ink-soft)]">
                              {typeLabel}
                              {item.meta ? ` · ${item.meta}` : ''}
                            </span>
                            <span className="block text-sm font-medium text-[var(--ink)] truncate">
                              {item.label}
                            </span>
                          </span>
                          <StatusPill status={item.status || 'Draft'} />
                        </label>
                      );
                    })}
                  </RadioGroup>
                )}
              </div>
            </div>
          ) : null}
        </div>

        <DialogFooter className="px-5 py-4 border-t border-[var(--outline)] bg-[var(--surface-container-low)]/50 gap-2 sm:gap-2">
          <button
            type="button"
            className="btn-outline-soft !px-4 !py-2 !text-sm"
            disabled={confirming}
            onClick={() => onOpenChange(false)}
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            className="btn-wine !px-4 !py-2 !text-sm"
            disabled={!canConfirm || confirming}
            onClick={handleConfirm}
          >
            {confirming ? t('common.loading') : t('common.publish')}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
