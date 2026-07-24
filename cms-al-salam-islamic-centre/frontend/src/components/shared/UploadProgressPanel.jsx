import React from 'react';
import { useTranslation } from 'react-i18next';
import { Loader2 } from 'lucide-react';

function formatBytes(n) {
  const v = Number(n) || 0;
  if (v < 1024) return `${v} B`;
  if (v < 1024 * 1024) return `${(v / 1024).toFixed(1)} KB`;
  return `${(v / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Visible upload pipeline: preparing → uploading (bytes) → finalizing → done.
 */
export default function UploadProgressPanel({
  fileName = '',
  phase = 'uploading',
  percent = 0,
  loaded = 0,
  total = 0,
  fileIndex = null,
  fileCount = null,
  kind = 'file',
  className = '',
}) {
  const { t } = useTranslation();
  const pct = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  const indeterminate = phase === 'preparing' || phase === 'finalizing';

  const phaseLabel =
    phase === 'preparing'
      ? t('upload.preparing')
      : phase === 'finalizing'
        ? kind === 'video'
          ? t('upload.finalizingVideo')
          : t('upload.finalizing')
        : phase === 'done'
          ? t('upload.complete')
          : t('upload.uploading');

  return (
    <div
      className={`rounded-xl border border-[var(--brand-pink-soft)] bg-[var(--brand-pink-tint)]/40 px-4 py-3 space-y-2 ${className}`}
      role="status"
      aria-live="polite"
      data-testid="upload-progress"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--ink)] truncate">
            {fileName || t('upload.file')}
          </p>
          <p className="text-xs text-[var(--ink-muted)] mt-0.5 flex items-center gap-1.5">
            {(phase === 'preparing' || phase === 'finalizing' || phase === 'uploading') && (
              <Loader2 size={12} className="animate-spin shrink-0 text-[var(--brand-pink)]" />
            )}
            <span>
              {phaseLabel}
              {fileCount > 1 && fileIndex != null
                ? ` · ${t('upload.fileOf', { current: fileIndex, total: fileCount })}`
                : ''}
            </span>
          </p>
        </div>
        <span className="text-sm font-bold tabular-nums text-[var(--brand-pink)] shrink-0">
          {indeterminate && phase !== 'done' ? '…' : `${pct}%`}
        </span>
      </div>

      <div className="h-2 rounded-full bg-white/80 overflow-hidden">
        <div
          className={`h-full rounded-full bg-[var(--brand-pink)] transition-[width] duration-150 ease-out ${
            indeterminate && phase !== 'done' ? 'animate-pulse' : ''
          }`}
          style={{
            width: indeterminate && phase !== 'done' ? `${Math.max(pct, 12)}%` : `${pct}%`,
          }}
        />
      </div>

      {total > 0 && (
        <p className="text-[11px] text-[var(--ink-soft)] tabular-nums">
          {t('upload.bytesOf', {
            loaded: formatBytes(loaded),
            total: formatBytes(total),
          })}
        </p>
      )}
    </div>
  );
}
