import React, { useMemo, useState } from 'react';
import useSWR, { mutate } from 'swr';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  UploadCloud,
  Search,
  BarChart3,
  Play,
  Trash2,
  RefreshCw,
  Film,
  Eye,
  Clock,
  Globe2,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '@/lib/api';
import BunnyPlayer from '@/components/shared/BunnyPlayer';
import { FadeIn } from '@/components/shared/PageTransition';
import UploadProgressPanel from '@/components/shared/UploadProgressPanel';
import { useViewport } from '@/contexts/ViewportContext';

const STATUS_LABEL = {
  0: 'Created',
  1: 'Uploaded',
  2: 'Processing',
  3: 'Transcoding',
  4: 'Ready',
  5: 'Error',
  6: 'Upload failed',
};

function chartFromMap(map = {}) {
  return Object.entries(map)
    .map(([key, value]) => ({
      label: key.length > 10 ? key.slice(5, 10) : key,
      full: key,
      value: Number(value) || 0,
    }))
    .sort((a, b) => String(a.full).localeCompare(String(b.full)));
}

function formatSeconds(sec) {
  const n = Number(sec) || 0;
  if (n < 60) return `${n}s`;
  const m = Math.floor(n / 60);
  const s = n % 60;
  if (m < 60) return `${m}m ${s}s`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

export default function StreamPage() {
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(null);
  const [title, setTitle] = useState('');

  const { data: config } = useSWR('bunny-config', api.bunnyConfig);
  const { data: stats, isLoading: statsLoading } = useSWR('bunny-stats', () => api.bunnyStatistics({}));
  const { data: library, isLoading: listLoading, error } = useSWR(
    ['bunny-videos', search],
    () => api.bunnyVideos({ search, itemsPerPage: 48 })
  );

  const { data: selected } = useSWR(
    selectedId ? ['bunny-video', selectedId] : null,
    () => api.bunnyVideo(selectedId)
  );

  const { data: videoStats } = useSWR(
    selectedId ? ['bunny-video-stats', selectedId] : null,
    () => api.bunnyStatistics({ videoGuid: selectedId })
  );

  const viewsSeries = useMemo(() => chartFromMap(stats?.viewsChart), [stats]);
  const watchSeries = useMemo(() => chartFromMap(stats?.watchTimeChart), [stats]);
  const countrySeries = useMemo(() => {
    const entries = Object.entries(stats?.countryViewCounts || {})
      .map(([country, value]) => ({ country, value: Number(value) || 0 }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
    return entries;
  }, [stats]);

  const items = library?.items || [];
  const totalViews = viewsSeries.reduce((s, d) => s + d.value, 0);
  const totalWatch = watchSeries.reduce((s, d) => s + d.value, 0);

  const refreshAll = async () => {
    await Promise.all([
      mutate('bunny-stats'),
      mutate((k) => Array.isArray(k) && k[0] === 'bunny-videos', undefined, { revalidate: true }),
    ]);
  };

  const onUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    setProgress({
      fileName: file.name,
      phase: 'preparing',
      percent: 0,
      loaded: 0,
      total: file.size || 0,
    });
    try {
      const video = await api.bunnyUpload(
        title.trim() || file.name.replace(/\.[^.]+$/, ''),
        file,
        {
          onProgress: (p) => setProgress({ fileName: file.name, ...p }),
        }
      );
      toast.success(t('stream.uploaded'));
      setTitle('');
      setSelectedId(video.guid);
      setProgress({
        fileName: file.name,
        phase: 'done',
        percent: 100,
        loaded: file.size || 0,
        total: file.size || 0,
      });
      setTimeout(() => setProgress(null), 1200);
      await refreshAll();
    } catch (err) {
      toast.error(err?.response?.data?.detail || err.message || t('stream.uploadFailed'));
      setProgress(null);
    } finally {
      setUploading(false);
    }
  };

  const onDelete = async (id) => {
    if (!window.confirm(t('stream.deleteConfirm'))) return;
    try {
      await api.bunnyDeleteVideo(id);
      if (selectedId === id) setSelectedId(null);
      toast.success(t('stream.deleted'));
      await refreshAll();
    } catch (err) {
      toast.error(err?.response?.data?.detail || err.message);
    }
  };

  if (config && config.configured === false) {
    return (
      <div className={isMobile ? 'px-4 py-5' : 'academy-page-wide'}>
        <div className="card-soft p-8 text-center text-sm text-[var(--ink-muted)]">
          {t('stream.notConfigured')}
        </div>
      </div>
    );
  }

  return (
    <div className={isMobile ? 'px-4 py-5 pb-10' : 'academy-page-wide'} data-testid="bunny-stream-page">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className={isMobile ? 'text-xl font-bold' : 'text-3xl font-bold mb-1'}>{t('stream.title')}</h1>
          <p className="text-sm text-[var(--ink-muted)]">
            {t('stream.subtitle')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn-outline-soft !text-xs" onClick={refreshAll}>
            <RefreshCw size={14} /> {t('common.refresh', { defaultValue: 'Refresh' })}
          </button>
          <label className={`btn-primary !text-xs cursor-pointer ${uploading ? 'opacity-60 pointer-events-none' : ''}`}>
            <UploadCloud size={14} />
            {uploading ? t('stream.uploading') : t('stream.upload')}
            <input type="file" accept="video/*" className="hidden" onChange={onUpload} disabled={uploading} />
          </label>
        </div>
      </div>

      <div className="mb-4">
        <input
          className="input-field !max-w-md"
          placeholder={t('stream.titlePlaceholder')}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={uploading}
        />
        <p className="text-[11px] text-[var(--ink-soft)] mt-1">{t('stream.titleHint')}</p>
      </div>

      {progress && <UploadProgressPanel kind="video" className="mb-6 !max-w-xl" {...progress} />}

      {/* Analytics KPIs */}
      <FadeIn className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <Kpi icon={Eye} label={t('stream.views')} value={statsLoading ? '…' : totalViews.toLocaleString()} />
        <Kpi icon={Clock} label={t('stream.watchTime')} value={statsLoading ? '…' : formatSeconds(totalWatch)} />
        <Kpi icon={Film} label={t('stream.videos')} value={library?.totalItems ?? (listLoading ? '…' : 0)} />
        <Kpi
          icon={BarChart3}
          label={t('stream.engagement')}
          value={videoStats?.engagementScore != null ? `${videoStats.engagementScore}` : '—'}
        />
      </FadeIn>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mb-6">
        <FadeIn delay={0.05} className="card-soft p-4 xl:col-span-2">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
            <BarChart3 size={16} /> {t('stream.viewsOverTime')}
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={viewsSeries}>
                <defs>
                  <linearGradient id="bunnyViews" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e87c80" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#e87c80" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8e6e0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="#76786D" />
                <YAxis tick={{ fontSize: 11 }} stroke="#76786D" width={36} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#e87c80" fill="url(#bunnyViews)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </FadeIn>

        <FadeIn delay={0.1} className="card-soft p-4">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
            <Globe2 size={16} /> {t('stream.topCountries')}
          </h3>
          <div className="h-56">
            {countrySeries.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={countrySeries} layout="vertical" margin={{ left: 8, right: 8 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="country" width={40} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#AEDBE1" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[var(--ink-soft)]">
                {t('stream.noCountryData')}
              </div>
            )}
          </div>
        </FadeIn>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)] gap-5">
        <FadeIn delay={0.12} className="space-y-3">
          <div className="relative">
            <Search size={14} className="absolute top-1/2 -translate-y-1/2 left-3 text-[var(--ink-soft)]" />
            <input
              className="input-field !pl-9"
              placeholder={t('stream.search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {error && (
            <div className="card-soft p-4 text-sm text-[var(--status-error-text)]">
              {error.message || t('stream.loadFailed')}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {items.map((v) => (
              <button
                key={v.guid}
                type="button"
                onClick={() => setSelectedId(v.guid)}
                className={`text-left card-soft overflow-hidden border transition-colors ${
                  selectedId === v.guid
                    ? 'border-[var(--brand-pink)] ring-1 ring-[var(--brand-pink)]/30'
                    : 'border-transparent hover:border-[var(--outline)]'
                }`}
              >
                <div className="aspect-video bg-[var(--surface-container)] relative">
                  {v.thumbnailUrl ? (
                    <img src={v.thumbnailUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-[var(--ink-soft)]">
                      <Play size={22} />
                    </div>
                  )}
                  <span className="absolute bottom-2 right-2 text-[10px] font-bold bg-black/70 text-white px-1.5 py-0.5 rounded">
                    {STATUS_LABEL[v.status] || v.status}
                  </span>
                </div>
                <div className="p-3">
                  <p className="text-sm font-semibold line-clamp-2">{v.title}</p>
                  <p className="text-[11px] text-[var(--ink-soft)] mt-1">
                    {v.views || 0} {t('stream.views').toLowerCase()} · {formatSeconds(v.length)}
                  </p>
                </div>
              </button>
            ))}
            {!listLoading && !items.length && (
              <div className="sm:col-span-2 card-soft p-8 text-center text-sm text-[var(--ink-muted)]">
                {t('stream.empty')}
              </div>
            )}
          </div>
        </FadeIn>

        <FadeIn delay={0.16} className="card-soft p-4 lg:sticky lg:top-6 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
          {!selectedId ? (
            <div className="py-16 text-center text-sm text-[var(--ink-soft)]">{t('stream.pickVideo')}</div>
          ) : (
            <div className="space-y-4">
              <BunnyPlayer
                videoId={selectedId}
                libraryId={config?.libraryId}
                embedUrl={selected?.embedUrlHeatmap || selected?.embedUrl}
                title={selected?.title}
                heatmap
              />
              <div>
                <h3 className="font-bold text-sm mb-1">{selected?.title || '…'}</h3>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <Meta label={t('stream.views')} value={selected?.views ?? '—'} />
                <Meta label={t('stream.avgWatch')} value={formatSeconds(selected?.averageWatchTime)} />
                <Meta label={t('stream.totalWatch')} value={formatSeconds(selected?.totalWatchTime)} />
                <Meta
                  label={t('stream.engagement')}
                  value={videoStats?.engagementScore != null ? videoStats.engagementScore : '—'}
                />
              </div>
              <p className="text-[11px] text-[var(--ink-muted)]">{t('stream.heatmapHint')}</p>
              <div className="flex gap-2">
                <button type="button" className="btn-outline-soft !text-xs flex-1" onClick={() => navigator.clipboard.writeText(selectedId)}>
                  {t('stream.copyId')}
                </button>
                <button type="button" className="btn-outline-soft !text-xs !text-[var(--status-error-text)]" onClick={() => onDelete(selectedId)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          )}
        </FadeIn>
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value }) {
  return (
    <div className="card-soft p-4 flex items-start gap-3">
      <div className="w-9 h-9 rounded-xl bg-[var(--brand-pink-tint)] text-[var(--brand-pink)] flex items-center justify-center shrink-0">
        <Icon size={16} />
      </div>
      <div>
        <p className="text-[11px] text-[var(--ink-soft)] font-medium">{label}</p>
        <p className="text-lg font-bold text-[var(--ink)] leading-tight">{value}</p>
      </div>
    </div>
  );
}

function Meta({ label, value }) {
  return (
    <div className="rounded-lg border border-[var(--outline)]/40 px-3 py-2">
      <div className="text-[10px] text-[var(--ink-soft)]">{label}</div>
      <div className="font-semibold">{value}</div>
    </div>
  );
}
