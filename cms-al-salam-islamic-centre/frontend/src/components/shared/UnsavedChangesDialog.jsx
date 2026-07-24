import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, FilePenLine, Send, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

/**
 * Alert when leaving a dirty editor: save draft, publish, or discard.
 */
export function UnsavedChangesDialog({
  open,
  onOpenChange,
  onSaveDraft,
  onPublish,
  onDiscard,
  onStay,
  confirming = false,
  busyAction = null,
}) {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && confirming) return;
        onOpenChange?.(next);
        if (!next) onStay?.();
      }}
    >
      <DialogContent className="max-w-md gap-0 p-0 overflow-hidden border-[var(--outline)] bg-[var(--surface)] sm:rounded-2xl">
        <DialogHeader className="px-5 pt-5 pb-3 text-left space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] flex items-center justify-center">
            <AlertTriangle size={18} />
          </div>
          <DialogTitle className="text-lg font-bold text-[var(--ink)]">
            {t('unsavedChanges.title')}
          </DialogTitle>
          <DialogDescription className="text-sm text-[var(--ink-muted)]">
            {t('unsavedChanges.subtitle')}
          </DialogDescription>
        </DialogHeader>

        <div className="px-5 pb-4 space-y-2">
          <button
            type="button"
            disabled={confirming}
            onClick={onSaveDraft}
            className="w-full flex items-center gap-3 rounded-xl border border-[var(--outline)] px-3.5 py-3 text-left hover:border-[var(--brand-sage)] hover:bg-[var(--brand-sage-tint)]/30 transition-colors disabled:opacity-50"
          >
            <span className="w-9 h-9 rounded-lg bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center shrink-0">
              <FilePenLine size={16} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[var(--ink)]">
                {busyAction === 'draft' ? t('common.loading') : t('unsavedChanges.saveDraft')}
              </span>
              <span className="block text-xs text-[var(--ink-muted)] mt-0.5">
                {t('unsavedChanges.saveDraftHint')}
              </span>
            </span>
          </button>

          <button
            type="button"
            disabled={confirming}
            onClick={onPublish}
            className="w-full flex items-center gap-3 rounded-xl border border-[var(--outline)] px-3.5 py-3 text-left hover:border-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)]/35 transition-colors disabled:opacity-50"
          >
            <span className="w-9 h-9 rounded-lg bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] flex items-center justify-center shrink-0">
              <Send size={16} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[var(--ink)]">
                {busyAction === 'publish' ? t('common.loading') : t('unsavedChanges.publish')}
              </span>
              <span className="block text-xs text-[var(--ink-muted)] mt-0.5">
                {t('unsavedChanges.publishHint')}
              </span>
            </span>
          </button>

          <button
            type="button"
            disabled={confirming}
            onClick={onDiscard}
            className="w-full flex items-center gap-3 rounded-xl border border-[var(--outline)] px-3.5 py-3 text-left hover:border-[var(--outline-strong)] hover:bg-[var(--surface-container-low)] transition-colors disabled:opacity-50"
          >
            <span className="w-9 h-9 rounded-lg bg-[var(--surface-container-low)] text-[var(--ink-soft)] flex items-center justify-center shrink-0">
              <Trash2 size={16} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[var(--ink)]">
                {t('unsavedChanges.discard')}
              </span>
              <span className="block text-xs text-[var(--ink-muted)] mt-0.5">
                {t('unsavedChanges.discardHint')}
              </span>
            </span>
          </button>
        </div>

        <DialogFooter className="px-5 py-4 border-t border-[var(--outline)] bg-[var(--surface-container-low)]/50">
          <button
            type="button"
            className="btn-outline-soft !px-4 !py-2 !text-sm w-full sm:w-auto"
            disabled={confirming}
            onClick={onStay}
          >
            {t('unsavedChanges.keepEditing')}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
