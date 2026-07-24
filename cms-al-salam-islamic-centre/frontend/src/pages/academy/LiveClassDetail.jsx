import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Save,
  Video,
  Link as LinkIcon,
  Upload,
  Calendar,
  Clock,
  User,
  Users,
  BookOpen,
  FileText,
  Info,
  Radio,
  ChevronDown,
} from 'lucide-react';
import { api } from '@/lib/api';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill, CategoryPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { localizedCourseName } from '@/lib/course';
import { localizedCommunityName } from '@/lib/community';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { requireFields } from '@/lib/scrollToRequiredField';
import {
  TIME_OPTIONS,
  TIMEZONE_OPTIONS,
  formatIsoToDisplayDate,
  normalizeTimeLabel,
  parseDisplayDateToIso,
  resolveTimeOption,
} from '@/lib/liveClassSchedule';

const PLATFORMS = ['Zoom', 'Google Meet', 'Microsoft Teams'];
const TIMEZONES = TIMEZONE_OPTIONS.map((tz) => tz.value);
const AUDIENCE_OPTIONS = ['Mixed', 'Women Only', 'Men Only'];

const EMPTY_FORM = {
  title: '',
  description: '',
  date: '',
  date_iso: '',
  start: '7:00 PM',
  end: '8:00 PM',
  tz: 'GST',
  platform: 'Zoom',
  meeting_link: '',
  teacher_id: '',
  co_teacher_id: '',
  community_id: '',
  course_id: '',
  chapter_id: '',
  status: 'Scheduled',
  color: 'pink',
  recording_available: false,
  audience: 'Mixed',
};

function normalizeTimezone(value) {
  if (!value) return 'GST';
  if (value === '(GMT+5) Pakistan') return 'PKT';
  return TIMEZONE_OPTIONS.some((tz) => tz.value === value) ? value : 'GST';
}

function SelectField({ icon: Icon, value, onChange, children, disabled = false }) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          size={14}
          className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)] pointer-events-none"
        />
      )}
      <select
        className={`input-field appearance-none pr-10 ${Icon ? 'ltr:pl-9 rtl:pr-9' : ''}`}
        value={value}
        onChange={onChange}
        disabled={disabled}
      >
        {children}
      </select>
      <ChevronDown
        size={14}
        className="absolute top-1/2 -translate-y-1/2 ltr:right-3 rtl:left-3 text-[var(--ink-soft)] pointer-events-none"
      />
    </div>
  );
}

function SectionHeader({ icon: Icon, title, color }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: `${color}18`, color }}
      >
        <Icon size={18} />
      </div>
      <h3 className="font-bold text-base">{title}</h3>
    </div>
  );
}

export default function LiveClassDetailPage() {
  const { classId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { isMobile } = useViewport();
  const isNew = classId === 'new';

  const { data: doc, isLoading } = useSWR(['live', classId], () => api.liveClass(classId));
  const { data: communities = [] } = useSWR('communities', api.communities);
  const { data: teachers = [] } = useSWR('teachers', api.teachers);

  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!doc) return;
    const queryDate = searchParams.get('date') || '';
    const dateIso =
      parseDisplayDateToIso(doc.date) ||
      (isNew && /^\d{4}-\d{2}-\d{2}$/.test(queryDate) ? queryDate : '');
    setForm({
      title: doc.title || '',
      description: doc.description || '',
      date: doc.date || formatIsoToDisplayDate(dateIso, i18n.language),
      date_iso: dateIso,
      start: resolveTimeOption(doc.start, '7:00 PM'),
      end: resolveTimeOption(doc.end, '8:00 PM'),
      tz: normalizeTimezone(doc.tz),
      platform: doc.platform || 'Zoom',
      meeting_link: doc.meeting_link || '',
      teacher_id: doc.teacher_id || searchParams.get('teacherId') || '',
      co_teacher_id: doc.co_teacher_id || '',
      community_id: doc.community_id || searchParams.get('communityId') || '',
      course_id: doc.course_id || '',
      chapter_id: doc.chapter_id || '',
      status: doc.status || 'Scheduled',
      color: doc.color || 'pink',
      recording_available: Boolean(doc.recording_available),
      audience: doc.audience || 'Mixed',
    });
  }, [doc, searchParams, i18n.language, isNew]);

  const { data: courses = [] } = useSWR(
    form.community_id ? ['courses', form.community_id] : null,
    () => api.courses(form.community_id)
  );

  const { data: chapters = [] } = useSWR(
    form.course_id ? ['chapters', form.course_id] : null,
    () => api.chapters(form.course_id)
  );

  const patch = (updates) => setForm((prev) => ({ ...prev, ...updates }));

  const teacher = useMemo(
    () => teachers.find((tc) => tc.id === form.teacher_id),
    [teachers, form.teacher_id]
  );
  const community = useMemo(
    () => communities.find((c) => c.id === form.community_id),
    [communities, form.community_id]
  );
  const course = useMemo(() => courses.find((c) => c.id === form.course_id), [courses, form.course_id]);
  const chapter = useMemo(
    () => chapters.find((c) => c.id === form.chapter_id),
    [chapters, form.chapter_id]
  );

  const refresh = async () => {
    await mutate('live-classes');
    await mutate(['live', classId]);
    if (searchParams.get('teacherId')) {
      await mutate(['teacher', searchParams.get('teacherId')]);
    }
  };

  const handleSave = async () => {
    const missing = requireFields([
      { key: 'live-title', ok: Boolean(form.title?.trim()) },
      { key: 'live-date', ok: Boolean(form.date_iso || form.date) },
      { key: 'live-community', ok: Boolean(form.community_id) },
      { key: 'live-course', ok: Boolean(form.course_id) },
      { key: 'live-teacher', ok: Boolean(form.teacher_id) },
    ]);
    if (missing) {
      toast.error(t('editor.fillRequired'));
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        date: form.date_iso
          ? formatIsoToDisplayDate(form.date_iso, i18n.language)
          : form.date,
        start: normalizeTimeLabel(form.start),
        end: normalizeTimeLabel(form.end),
      };
      await api.saveLiveClass(classId, payload);
      await refresh();
      toast.success(t('live.classSaved'));
      scheduleReturnAfterSave(navigate);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStartClass = async () => {
    if (isNew) {
      toast.error(t('live.saveFirst'));
      return;
    }
    if (form.status === 'Live' && form.meeting_link) {
      window.open(form.meeting_link, '_blank', 'noopener,noreferrer');
      return;
    }
    setSaving(true);
    try {
      await api.updateLiveClassStatus(classId, 'Live');
      patch({ status: 'Live' });
      await refresh();
      toast.success(t('live.classStarted'));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancelClass = async () => {
    if (isNew) {
      navigate('/academy/live');
      return;
    }
    if (!window.confirm(t('live.cancelConfirm'))) return;
    setSaving(true);
    try {
      await api.deleteLiveClass(classId);
      await mutate('live-classes');
      if (searchParams.get('teacherId')) {
        await mutate(['teacher', searchParams.get('teacherId')]);
      }
      toast.success(t('live.classCancelled'));
      navigate('/academy/live');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !doc) return <div className="p-4">{t('common.loading')}</div>;

  const pageTitle = isNew ? t('live.schedule') : form.title || t('live.detailTitle');

  return (
    <div className={isMobile ? 'pb-8' : 'academy-page-wide'} data-testid="live-class-detail">
      {!isMobile && (
        <Breadcrumb
          items={[
            { label: t('live.title'), to: '/academy/live' },
            { label: pageTitle },
          ]}
        />
      )}

      <div className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6 ${isMobile ? 'px-4 pt-4' : 'mt-4'}`}>
        <div>
          <h1 className="text-xl shell-lg:text-2xl lg:text-3xl font-bold">{t('live.detailTitle')}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {['Scheduled', 'Live', 'Completed'].map((st) => (
              <span
                key={st}
                className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                  form.status === st
                    ? st === 'Scheduled'
                      ? 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] border-[var(--accent-blue-soft)]'
                      : st === 'Live'
                        ? 'bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] border-[var(--brand-sage-soft)]'
                        : 'bg-[var(--surface-container)] text-[var(--ink-muted)] border-[var(--outline)]'
                    : 'bg-white text-[var(--ink-soft)] border-[var(--outline)]'
                }`}
              >
                {st === 'Scheduled' ? t('live.scheduled') : st === 'Live' ? t('live.liveNow') : t('live.past')}
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            className="btn-outline-soft !text-xs !text-[var(--brand-pink)] !border-[var(--brand-pink)]"
            disabled={saving}
            onClick={handleSave}
          >
            <Save size={14} /> {t('live.saveClass')}
          </button>
          <button type="button" className="btn-primary !text-xs" disabled={saving} onClick={handleStartClass}>
            <Radio size={14} /> {t('live.startClass')}
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 shell-lg:grid-cols-3 gap-4 shell-lg:gap-6 ${isMobile ? 'px-4' : ''}`}>
        <FadeIn delay={0.05} className="xl:col-span-2 space-y-5">
          <div className="card-soft p-6">
            <SectionHeader icon={Calendar} title={`1. ${t('live.classInfo')}`} color="var(--brand-pink)" />
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.classTitle')}</label>
                <input
                  className="input-field"
                  value={form.title}
                  onChange={(e) => patch({ title: e.target.value })}
                  data-field="live-title"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('live.date')}</label>
                  <div className="relative">
                    <Calendar
                      size={14}
                      className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)] pointer-events-none"
                    />
                    <input
                      type="date"
                      className="input-field ltr:pl-9 rtl:pr-9"
                      value={form.date_iso}
                      data-field="live-date"
                      onChange={(e) => {
                        const dateIso = e.target.value;
                        patch({
                          date_iso: dateIso,
                          date: formatIsoToDisplayDate(dateIso, i18n.language),
                        });
                      }}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('live.startTime')}</label>
                  <SelectField
                    icon={Clock}
                    value={form.start}
                    onChange={(e) => patch({ start: e.target.value })}
                  >
                    {TIME_OPTIONS.map((time) => (
                      <option key={`start-${time}`} value={time}>
                        {time}
                      </option>
                    ))}
                  </SelectField>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('live.endTime')}</label>
                  <SelectField
                    icon={Clock}
                    value={form.end}
                    onChange={(e) => patch({ end: e.target.value })}
                  >
                    {TIME_OPTIONS.map((time) => (
                      <option key={`end-${time}`} value={time}>
                        {time}
                      </option>
                    ))}
                  </SelectField>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('live.timeZone')}</label>
                  <SelectField value={form.tz} onChange={(e) => patch({ tz: e.target.value })}>
                    {TIMEZONE_OPTIONS.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </SelectField>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('live.audience')}</label>
                  <select
                    className="input-field"
                    value={form.audience}
                    data-field="live-audience"
                    onChange={(e) => patch({ audience: e.target.value })}
                  >
                    {AUDIENCE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.description')}</label>
                <textarea
                  className="input-field min-h-[88px] resize-y"
                  value={form.description}
                  onChange={(e) => patch({ description: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="card-soft p-6">
            <SectionHeader icon={LinkIcon} title={`2. ${t('live.attachment')}`} color="var(--brand-pink)" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.community')}</label>
                <select
                  className="input-field"
                  value={form.community_id}
                  data-field="live-community"
                  onChange={(e) => patch({ community_id: e.target.value, course_id: '', chapter_id: '' })}
                >
                  <option value="">{t('live.selectCommunity')}</option>
                  {communities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {localizedCommunityName(c, i18n.language)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.course')}</label>
                <select
                  className="input-field"
                  value={form.course_id}
                  data-field="live-course"
                  onChange={(e) => patch({ course_id: e.target.value, chapter_id: '' })}
                  disabled={!form.community_id}
                >
                  <option value="">{t('live.selectCourse')}</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {localizedCourseName(c, i18n.language)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">{t('live.chapter')}</label>
                <select
                  className="input-field"
                  value={form.chapter_id}
                  onChange={(e) => patch({ chapter_id: e.target.value })}
                  disabled={!form.course_id}
                >
                  <option value="">{t('live.chapterOptional')}</option>
                  {chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-[var(--ink-muted)] mt-2">{t('live.attachmentHint')}</p>
              </div>
            </div>
          </div>

          <div className="card-soft p-6">
            <SectionHeader icon={User} title={`3. ${t('live.teacher')}`} color="var(--accent-orange)" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.teacher')}</label>
                <select
                  className="input-field"
                  value={form.teacher_id}
                  data-field="live-teacher"
                  onChange={(e) => patch({ teacher_id: e.target.value })}
                >
                  <option value="">{t('live.selectTeacher')}</option>
                  {teachers.map((tc) => (
                    <option key={tc.id} value={tc.id}>
                      {tc.initials} {tc.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.coTeacher')}</label>
                <select
                  className="input-field"
                  value={form.co_teacher_id}
                  onChange={(e) => patch({ co_teacher_id: e.target.value })}
                >
                  <option value="">{t('live.selectCoTeacher')}</option>
                  {teachers
                    .filter((tc) => tc.id !== form.teacher_id)
                    .map((tc) => (
                      <option key={tc.id} value={tc.id}>
                        {tc.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          </div>

          <div className="card-soft p-6">
            <SectionHeader icon={Video} title={`4. ${t('live.meetingLink')}`} color="var(--accent-blue)" />
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.meetingPlatform')}</label>
                <select
                  className="input-field"
                  value={form.platform}
                  onChange={(e) => patch({ platform: e.target.value })}
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('live.meetingLink')}</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <LinkIcon
                      size={14}
                      className="absolute top-1/2 -translate-y-1/2 ltr:left-3 rtl:right-3 text-[var(--ink-soft)]"
                    />
                    <input
                      className="input-field ltr:pl-9 rtl:pr-9"
                      value={form.meeting_link}
                      onChange={(e) => patch({ meeting_link: e.target.value })}
                      placeholder="https://zoom.us/j/1234567890"
                    />
                  </div>
                  {form.meeting_link && (
                    <a
                      href={form.meeting_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-outline-soft !text-xs shrink-0"
                    >
                      {t('live.testLink')}
                    </a>
                  )}
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-2">{t('live.joinHelp')}</p>
              </div>
            </div>
          </div>

          <div className="card-soft p-6">
            <SectionHeader icon={Upload} title={`5. ${t('live.recording')}`} color="var(--brand-sage)" />
            <label className="flex items-center gap-2 text-sm mb-4">
              <input
                type="checkbox"
                checked={form.recording_available}
                onChange={(e) => patch({ recording_available: e.target.checked })}
              />
              {t('live.recordingAvailable')}
            </label>
            <div className="border-2 border-dashed border-[var(--outline)] rounded-xl p-6 flex items-center gap-4 bg-[var(--surface-container-low)]/40">
              <Upload size={20} className="text-[var(--brand-pink)] shrink-0" />
              <div className="text-sm text-[var(--ink-muted)]">{t('live.chooseFile')}</div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              className="text-sm font-semibold text-[var(--brand-pink)] hover:underline"
              disabled={saving}
              onClick={handleCancelClass}
            >
              {t('live.cancelClass')}
            </button>
          </div>
        </FadeIn>

        <FadeIn delay={0.12} className="space-y-5">
          <div className="card-soft overflow-hidden sticky top-6">
            <div className="h-36 bg-gradient-to-br from-[var(--brand-sage-tint)] to-[var(--accent-blue-tint)] flex items-center justify-center">
              <Video size={40} className="text-[var(--brand-sage)] opacity-60" />
            </div>
            <div className="p-5 space-y-4">
              <div>
                <h3 className="font-bold text-lg">{form.title || t('live.classTitle')}</h3>
                <StatusPill status={form.status} className="mt-2 !text-[10px]" />
              </div>
              <div className="space-y-2.5 text-sm">
                {[
                  [Calendar, form.date || '—'],
                  [Clock, form.start && form.end ? `${form.start} - ${form.end} (${form.tz})` : '—'],
                  [User, teacher?.name || '—'],
                  [Users, community ? `${t('live.community')}: ${community.name}` : '—'],
                  [BookOpen, course ? `${t('live.course')}: ${localizedCourseName(course, i18n.language)}` : '—'],
                  [FileText, chapter ? `${t('live.chapter')}: ${chapter.name}` : '—'],
                  [Video, form.platform ? `${t('live.meetingPlatform')}: ${form.platform}` : '—'],
                ].map(([Icon, text], idx) => (
                  <div key={idx} className="flex items-start gap-2 text-[var(--ink-muted)]">
                    <Icon size={14} className="shrink-0 mt-0.5" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
              {community && course && (
                <div className="flex flex-wrap gap-2">
                  <CategoryPill label={community.name} color={community.color} />
                  <CategoryPill label={localizedCourseName(course, i18n.language)} color={course.color || 'blue'} />
                </div>
              )}
              <div className="rounded-xl bg-[var(--accent-blue-tint)] p-3 flex gap-2 text-xs text-[var(--accent-blue)]">
                <Info size={14} className="shrink-0 mt-0.5" />
                {t('live.enrolledHint')}
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
