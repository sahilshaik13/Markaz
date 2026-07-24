import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { UploadCloud, Trash2, FileText, Image as ImageIcon, Music, ExternalLink } from 'lucide-react';
import { api } from '@/lib/api';
import UploadProgressPanel from '@/components/shared/UploadProgressPanel';

const ACCEPT =
  '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.png,.jpg,.jpeg,.gif,.webp,.mp3,.wav,.m4a,.zip';

function typeIcon(type) {
  if (type === 'Image') return ImageIcon;
  if (type === 'Audio') return Music;
  return FileText;
}

/**
 * Non-video lesson materials → Supabase Storage via BFF.
 */
export default function LessonMaterialsUpload({
  materials = [],
  onChange,
  communityId = '',
  courseId = '',
  lessonId = '',
  disabled = false,
  compact = false,
}) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(null);

  const setMaterials = (next) => onChange?.(Array.isArray(next) ? next : []);

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length || disabled || uploading) return;
    setUploading(true);
    const added = [];
    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        if ((file.type || '').startsWith('video/')) {
          toast.error(t('lesson.materialsNoVideo'));
          continue;
        }
        setProgress({
          fileName: file.name,
          phase: 'preparing',
          percent: 0,
          loaded: 0,
          total: file.size || 0,
          fileIndex: i + 1,
          fileCount: files.length,
        });
        const item = await api.uploadMedia(
          file,
          {
            communityId,
            courseId,
            lessonId: lessonId && lessonId !== 'new' ? lessonId : undefined,
          },
          {
            onProgress: (p) =>
              setProgress({
                fileName: file.name,
                fileIndex: i + 1,
                fileCount: files.length,
                ...p,
              }),
          }
        );
        added.push(item);
      }
      if (added.length) {
        setMaterials([...(materials || []), ...added]);
        toast.success(t('media.uploadSuccess'));
        setProgress((prev) =>
          prev
            ? { ...prev, phase: 'done', percent: 100, loaded: prev.total || 0 }
            : null
        );
        setTimeout(() => setProgress(null), 1000);
      } else {
        setProgress(null);
      }
    } catch (err) {
      toast.error(err?.response?.data?.detail || err?.message || t('media.uploadError'));
      setProgress(null);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onPick = (e) => uploadFiles(e.target.files);
  const onDrop = (e) => {
    e.preventDefault();
    if (disabled || uploading) return;
    uploadFiles(e.dataTransfer.files);
  };

  const removeAt = (idx) => {
    setMaterials((materials || []).filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3" data-testid="lesson-materials-upload">
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        className={`border-2 border-dashed border-[var(--outline)] rounded-xl ${
          compact ? 'p-4' : 'p-6'
        } flex items-center justify-between gap-4 bg-[var(--surface-container-low)]/40`}
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-10 h-10 rounded-full bg-[var(--brand-pink-tint)] flex items-center justify-center text-[var(--brand-pink)] shrink-0">
            <UploadCloud size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium">{t('lesson.dragDrop')}</p>
            <p className="text-xs text-[var(--ink-soft)]">{t('lesson.dragDropFormats')}</p>
          </div>
        </div>
        <label
          className={`btn-outline-soft !text-xs !text-[var(--accent-teal)] cursor-pointer shrink-0 ${
            disabled || uploading ? 'opacity-50 pointer-events-none' : ''
          }`}
        >
          <UploadCloud size={12} /> {uploading ? t('upload.uploading') : t('media.upload')}
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPT}
            className="hidden"
            disabled={disabled || uploading}
            onChange={onPick}
          />
        </label>
      </div>

      {progress && <UploadProgressPanel kind="file" {...progress} />}

      {(materials || []).length > 0 && (
        <ul className="space-y-2">
          {materials.map((m, idx) => {
            const Icon = typeIcon(m.type);
            return (
              <li
                key={m.id || m.path || idx}
                className="flex items-center gap-3 rounded-xl border border-[var(--outline)] bg-white px-3 py-2.5"
              >
                <div className="w-8 h-8 rounded-lg bg-[var(--surface-container-low)] flex items-center justify-center text-[var(--brand-pink)] shrink-0">
                  <Icon size={14} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{m.name}</p>
                  <p className="text-[11px] text-[var(--ink-soft)]">
                    {[m.format, m.size_label || m.size].filter(Boolean).join(' · ')}
                  </p>
                </div>
                {m.url && (
                  <a
                    href={m.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--accent-teal)] p-1.5 rounded-lg hover:bg-[var(--accent-teal-tint)]"
                    aria-label={t('common.open')}
                  >
                    <ExternalLink size={14} />
                  </a>
                )}
                <button
                  type="button"
                  className="text-[var(--status-error-text)] p-1.5 rounded-lg hover:bg-[var(--brand-pink-tint)]"
                  disabled={disabled || uploading}
                  onClick={() => removeAt(idx)}
                  aria-label={t('common.delete')}
                >
                  <Trash2 size={14} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
