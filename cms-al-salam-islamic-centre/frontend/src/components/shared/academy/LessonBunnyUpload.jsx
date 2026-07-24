import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { UploadCloud, Trash2, RefreshCw, CheckCircle2 } from 'lucide-react';
import useSWR from 'swr';
import { api } from '@/lib/api';
import BunnyPlayer from '@/components/shared/BunnyPlayer';
import UploadProgressPanel from '@/components/shared/UploadProgressPanel';

/**
 * Per-lesson video upload — attaches the hosted video to the form automatically.
 */
export default function LessonBunnyUpload({
  videoId,
  lessonTitle = '',
  onChange,
  disabled = false,
  compact = false,
}) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(null);
  const { data: config } = useSWR('bunny-config', api.bunnyConfig);

  const uploadFile = async (file) => {
    if (!file || disabled || uploading) return;
    setUploading(true);
    setProgress({
      fileName: file.name,
      phase: 'preparing',
      percent: 0,
      loaded: 0,
      total: file.size || 0,
    });
    try {
      const title =
        (lessonTitle || '').trim() ||
        file.name.replace(/\.[^.]+$/, '') ||
        t('lesson.videoLesson');
      const video = await api.bunnyUpload(title, file, {
        onProgress: (p) => setProgress({ fileName: file.name, ...p }),
      });
      const guid = video?.guid;
      if (!guid) throw new Error(t('lesson.bunnyUploadFailed'));
      onChange?.(guid);
      toast.success(t('lesson.bunnyUploaded'));
      setProgress({
        fileName: file.name,
        phase: 'done',
        percent: 100,
        loaded: file.size || 0,
        total: file.size || 0,
      });
      setTimeout(() => setProgress(null), 1200);
    } catch (err) {
      toast.error(err?.response?.data?.detail || err?.message || t('lesson.bunnyUploadFailed'));
      setProgress(null);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onPick = (e) => {
    const file = e.target.files?.[0];
    uploadFile(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    if (disabled || uploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  const progressNode = progress ? (
    <UploadProgressPanel kind="video" {...progress} />
  ) : null;

  if (videoId) {
    return (
      <div className="space-y-3" data-field="lesson-bunny" data-testid="lesson-bunny-attached">
        <div className="flex items-center justify-between gap-2">
          <label className="block text-sm font-medium">
            {t('lesson.bunnyVideo')} <span className="text-[var(--brand-pink)]">*</span>
          </label>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand-sage)]">
            <CheckCircle2 size={12} /> {t('lesson.bunnyAttached')}
          </span>
        </div>
        {!uploading && (
          <BunnyPlayer
            videoId={videoId}
            libraryId={config?.libraryId}
            title={lessonTitle || t('lesson.videoLesson')}
          />
        )}
        {progressNode}
        <div className="flex flex-wrap gap-2">
          <label
            className={`btn-outline-soft !text-xs cursor-pointer ${
              disabled || uploading ? 'opacity-50 pointer-events-none' : ''
            }`}
          >
            <RefreshCw size={12} /> {uploading ? t('lesson.bunnyUploading') : t('lesson.bunnyReplace')}
            <input
              ref={inputRef}
              type="file"
              accept="video/*"
              className="hidden"
              disabled={disabled || uploading}
              onChange={onPick}
            />
          </label>
          <button
            type="button"
            className="btn-outline-soft !text-xs !text-[var(--status-error-text)]"
            disabled={disabled || uploading}
            onClick={() => onChange?.('')}
          >
            <Trash2 size={12} /> {t('lesson.bunnyRemove')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2" data-field="lesson-bunny" data-testid="lesson-bunny-upload">
      <label className="block text-sm font-medium">
        {t('lesson.bunnyVideo')} <span className="text-[var(--brand-pink)]">*</span>
      </label>
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className={`border-2 border-dashed rounded-xl ${
          compact ? 'p-4' : 'p-6'
        } flex flex-col sm:flex-row items-center gap-4 bg-[var(--surface-container-low)]/50 border-[var(--outline)] ${
          uploading ? 'opacity-90' : 'hover:border-[var(--brand-pink-soft)]'
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] flex items-center justify-center shrink-0">
          <UploadCloud size={20} />
        </div>
        <div className="flex-1 text-center sm:text-start min-w-0">
          <p className="text-sm font-medium">{t('lesson.bunnyDrop')}</p>
          <p className="text-xs text-[var(--ink-soft)] mt-0.5">{t('lesson.bunnyDropHint')}</p>
        </div>
        <label
          className={`btn-primary !text-xs cursor-pointer shrink-0 ${
            disabled || uploading ? 'opacity-50 pointer-events-none' : ''
          }`}
        >
          <UploadCloud size={14} />
          {uploading ? t('lesson.bunnyUploading') : t('lesson.bunnyUpload')}
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            className="hidden"
            disabled={disabled || uploading}
            onChange={onPick}
          />
        </label>
      </div>
      {progressNode}
    </div>
  );
}
