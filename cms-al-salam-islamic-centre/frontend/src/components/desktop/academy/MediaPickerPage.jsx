import React, { useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useSWR, { mutate } from 'swr';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { localizedCourseName } from '@/lib/course';
import { localizedName, MEDIA_TYPE_KEYS } from '@/lib/content';
import { localizedCommunityName } from '@/lib/community';
import {
  mediaAssetSrc,
  matchesMediaSearch,
  matchesMediaTab,
  pdfPreviewLabel,
} from '@/lib/media';
import {
  UploadCloud,
  Search,
  SlidersHorizontal,
  Image as ImageIcon,
  FileText,
  Music,
  Grid3x3,
  X,
  Trash2,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { FadeIn } from '@/components/shared/PageTransition';
import UploadProgressPanel from '@/components/shared/UploadProgressPanel';
import { useViewport } from '@/contexts/ViewportContext';

const ACCEPT =
  '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.png,.jpg,.jpeg,.gif,.webp,.mp3,.wav,.m4a,.zip';

const TYPE_BADGE = {
  Image: 'bg-[var(--brand-sage-tint)] text-[var(--brand-sage)]',
  PDF: 'bg-[var(--accent-orange-tint)] text-[var(--accent-orange)]',
  Audio: 'bg-[var(--accent-teal-tint)] text-[var(--accent-teal)]',
  Document: 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]',
};

const TABS = [
  { key: 'All', icon: Grid3x3, labelKey: 'media.all' },
  { key: 'Images', icon: ImageIcon, labelKey: 'media.images' },
  { key: 'PDFs', icon: FileText, labelKey: 'media.pdfs' },
  { key: 'Audio', icon: Music, labelKey: 'media.audio' },
  { key: 'Documents', icon: FileText, labelKey: 'media.documents' },
];

function sizeText(item) {
  return item.size_label || item.size || '';
}

function MediaThumb({ item, large = false, alt }) {
  const src = mediaAssetSrc(item);
  const height = large ? 'h-full min-h-[140px]' : 'h-32';
  const imageAlt = alt || item.name;

  if (item.type === 'Audio') {
    return (
      <div className={`relative ${height} bg-[var(--surface-container-low)] flex items-center justify-center px-4`}>
        <Music size={28} className="text-[var(--accent-teal)]" />
      </div>
    );
  }

  if ((item.type === 'PDF' || item.type === 'Document') && !(item.type === 'PDF' && src && /\.(png|jpe?g|webp|gif)$/i.test(src))) {
    return (
      <div className={`relative ${height} bg-[var(--surface-container)] flex items-center justify-center px-4`}>
        <h3 className="font-serif-en text-2xl text-[var(--ink-muted)] text-center leading-tight">
          {pdfPreviewLabel(item.name) || item.format || 'FILE'}
        </h3>
      </div>
    );
  }

  return (
    <div className={`relative ${height} bg-[var(--surface-container-low)] overflow-hidden`}>
      {src && item.type === 'Image' ? (
        <img src={src} alt={imageAlt} className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <FileText size={32} className="text-[var(--ink-soft)]" />
        </div>
      )}
    </div>
  );
}

function MediaCard({ item, isSelected, onSelect }) {
  const { t, i18n } = useTranslation();
  const displayName = localizedName(item, i18n.language) || item.name;
  const typeKey = MEDIA_TYPE_KEYS[item.type];
  const typeLabel = typeKey ? t(typeKey) : item.type;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(item)}
      className={`border bg-white rounded-2xl overflow-hidden shadow-sm cursor-pointer flex flex-col transition-all ${
        isSelected
          ? 'border-[var(--brand-pink)] ring-2 ring-[var(--brand-pink)]/20'
          : 'border-[var(--outline)]/50 hover:shadow-md hover:border-[var(--outline-strong)]'
      }`}
    >
      <div className="relative">
        <MediaThumb item={item} alt={displayName} />
        <span
          className={`absolute top-2 left-2 ${TYPE_BADGE[item.type] || TYPE_BADGE.Document} text-[10px] font-bold px-2 py-0.5 rounded-md`}
        >
          {typeLabel}
        </span>
      </div>
      <div className="p-4 flex-1 flex flex-col gap-3">
        <div>
          <h4 className="font-bold text-sm leading-snug mb-1 line-clamp-2">{displayName}</h4>
          <p className="text-xs text-[var(--ink-muted)]">
            {[item.format, sizeText(item), item.uploaded].filter(Boolean).join(' • ')}
          </p>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(item);
          }}
          className={`mt-auto self-end px-4 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
            isSelected
              ? 'bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] border-[var(--brand-pink)]'
              : 'text-[var(--brand-pink)] border-[var(--outline)] hover:border-[var(--brand-pink)] hover:bg-[var(--brand-pink-tint)]'
          }`}
        >
          {t('media.select')}
        </button>
      </div>
    </div>
  );
}

function SelectedAssetPanel({ selected, onClose, onRemove }) {
  const { t, i18n } = useTranslation();
  if (!selected) return null;
  const displayName = localizedName(selected, i18n.language) || selected.name;
  const typeKey = MEDIA_TYPE_KEYS[selected.type];
  const typeLabel = typeKey ? t(typeKey) : selected.type;

  return (
    <div className="card-soft p-6 sticky top-6">
      <div className="flex justify-between items-start mb-4">
        <h3 className="font-bold text-base">{t('media.selected')}</h3>
        <button type="button" onClick={onClose} aria-label={t('common.cancel')}>
          <X size={16} className="text-[var(--ink-soft)] hover:text-[var(--ink)]" />
        </button>
      </div>

      <div className="rounded-xl overflow-hidden mb-4 border border-[var(--outline)] bg-[var(--surface-container-low)]">
        <MediaThumb item={selected} large alt={displayName} />
      </div>

      <h4 className="font-bold mb-3 leading-snug">{displayName}</h4>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className={`pill !text-[10px] ${TYPE_BADGE[selected.type] || TYPE_BADGE.Document}`}>
          {typeLabel}
        </span>
        <span className="pill pill-neutral !text-[10px]">
          {[selected.format, sizeText(selected)].filter(Boolean).join(' • ')}
        </span>
      </div>

      <div className="space-y-2.5 text-sm mb-5 border-t border-[var(--outline)] pt-4">
        <div className="flex justify-between gap-4">
          <span className="text-[var(--ink-muted)]">{t('media.uploaded')}</span>
          <span className="font-medium text-right">{selected.uploaded || '—'}</span>
        </div>
      </div>

      <div className="flex gap-2">
        {selected.url && (
          <a
            href={selected.url}
            target="_blank"
            rel="noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-[var(--accent-teal)] border border-[var(--accent-teal-soft)] hover:bg-[var(--accent-teal-tint)]"
          >
            {t('common.open')}
          </a>
        )}
        <button
          type="button"
          onClick={() => onRemove?.(selected)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-[var(--brand-pink)] border border-[var(--brand-pink-soft)] hover:bg-[var(--brand-pink-tint)]"
        >
          <Trash2 size={12} /> {t('media.remove')}
        </button>
      </div>
    </div>
  );
}

export default function MediaPickerPage() {
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const inputRef = useRef(null);
  const [searchParams] = useSearchParams();
  const communityId = searchParams.get('community') || '';
  const courseId = searchParams.get('course') || '';

  const { data: media = [], isLoading } = useSWR('media', api.media);
  const { data: community } = useSWR(communityId ? ['community', communityId] : null, () =>
    api.community(communityId)
  );
  const { data: course } = useSWR(courseId ? ['course', courseId] : null, () => api.course(courseId));

  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('All');
  const [selected, setSelected] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(null);

  React.useEffect(() => {
    if (media.length && !selected) setSelected(media[0]);
  }, [media, selected]);

  const filtered = useMemo(
    () => media.filter((m) => matchesMediaTab(m, tab)).filter((m) => matchesMediaSearch(m, search, i18n.language)),
    [media, tab, search, i18n.language]
  );

  const uploadFiles = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length || uploading) return;
    setUploading(true);
    try {
      let last = null;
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
        last = await api.uploadMedia(
          file,
          { communityId, courseId },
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
      }
      await mutate('media');
      if (last) {
        setSelected(last);
        toast.success(t('media.uploadSuccess'));
        setProgress((prev) =>
          prev ? { ...prev, phase: 'done', percent: 100, loaded: prev.total || 0 } : null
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

  const removeSelected = async (item) => {
    if (!item?.path) return;
    try {
      await api.deleteMedia(item.path);
      await mutate('media');
      setSelected(null);
      toast.success(t('media.deleteSuccess'));
    } catch (err) {
      toast.error(err?.response?.data?.detail || err?.message || t('media.deleteError'));
    }
  };

  const communityName = community
    ? localizedCommunityName(community, i18n.language)
    : communityId || t('common.loading');
  const courseName = course ? localizedCourseName(course, i18n.language) : courseId || t('common.loading');

  return (
    <div className={isMobile ? 'px-4 py-5 pb-24' : 'academy-page-wide shell-lg:max-w-[1400px]'} data-testid="media-picker">
      {!isMobile && (
        <Breadcrumb
          items={[
            { label: t('nav.communities'), to: '/academy/communities' },
            ...(communityId
              ? [{ label: communityName, to: `/academy/communities/${communityId}` }]
              : []),
            ...(courseId && communityId
              ? [
                  {
                    label: courseName,
                    to: `/academy/communities/${communityId}/courses/${courseId}`,
                  },
                ]
              : []),
            { label: t('media.title') },
          ]}
        />
      )}

      <div className={`flex justify-between items-start gap-4 ${isMobile ? 'mt-2' : 'mt-6'} mb-6`}>
        <div>
          <h1 className={`font-bold ${isMobile ? 'text-xl' : 'academy-title'} mb-1`}>{t('media.title')}</h1>
          <p className={`text-[var(--ink-muted)] ${isMobile ? 'text-xs' : 'text-sm'}`}>
            {t('media.subtitle')}
          </p>
        </div>
        <label className={`btn-wine shrink-0 !px-5 !py-2.5 cursor-pointer ${uploading ? 'opacity-60 pointer-events-none' : ''}`}>
          <UploadCloud size={16} /> {uploading ? t('common.loading') : t('media.upload')}
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPT}
            className="hidden"
            disabled={uploading}
            onChange={(e) => uploadFiles(e.target.files)}
          />
        </label>
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 min-w-0">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              uploadFiles(e.dataTransfer.files);
            }}
            className="border-2 border-dashed border-[var(--accent-blue-soft)] bg-[var(--accent-blue-tint)]/25 rounded-2xl p-8 flex flex-col items-center mb-6 text-center"
          >
            <div className="w-14 h-14 rounded-full bg-white/80 flex items-center justify-center mb-4 shadow-sm">
              <UploadCloud size={28} className="text-[var(--accent-blue)]" />
            </div>
            <h3 className="text-lg font-bold mb-1">{t('media.dragDrop')}</h3>
            <p className="text-[var(--ink-soft)] text-sm mb-1">{t('media.dragDropAlt')}</p>
            <p className="text-[var(--ink-soft)] text-xs">{t('media.supportedFormats')}</p>
          </div>

          {progress && <UploadProgressPanel kind="file" className="mb-6" {...progress} />}

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5">
            <div className="flex bg-white border border-[var(--outline)] rounded-xl p-1 overflow-x-auto scrollbar-hide">
              {TABS.map(({ key, icon: Icon, labelKey }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold whitespace-nowrap transition-colors ${
                    tab === key
                      ? 'bg-[var(--brand-sage-tint)] text-[var(--brand-sage)]'
                      : 'text-[var(--ink-muted)] hover:bg-[var(--surface-container-low)]'
                  }`}
                >
                  <Icon size={14} />
                  {t(labelKey)}
                </button>
              ))}
            </div>

            <div className="flex gap-2 shrink-0">
              <div className="relative flex-1 lg:flex-none">
                <Search
                  size={16}
                  className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('media.searchPlaceholder')}
                  className="input-field ltr:pl-9 rtl:pr-9 w-full lg:!w-64"
                />
              </div>
              <button
                type="button"
                className="btn-outline-soft !px-3"
                aria-label={t('common.filter')}
              >
                <SlidersHorizontal size={16} />
              </button>
            </div>
          </div>

          <FadeIn delay={0.08} className="grid grid-cols-1 sm:grid-cols-2 shell-lg:grid-cols-3 2xl:grid-cols-4 gap-4">
            {filtered.map((m) => (
              <MediaCard
                key={m.id || m.path}
                item={m}
                onSelect={setSelected}
                isSelected={selected?.id === m.id || selected?.path === m.path}
              />
            ))}
          </FadeIn>

          {!filtered.length && !isLoading && (
            <p className="text-center text-sm text-[var(--ink-muted)] py-10">{t('common.noResults')}</p>
          )}
        </div>

        {selected && (
          <FadeIn delay={0.12} className={isMobile ? 'w-full' : 'w-[320px] shrink-0'}>
            <SelectedAssetPanel
              selected={selected}
              onClose={() => setSelected(null)}
              onRemove={removeSelected}
            />
          </FadeIn>
        )}
      </div>
    </div>
  );
}
