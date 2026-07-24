import React, { useEffect, useState } from 'react';
import useSWR, { mutate } from 'swr';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Check,
  Settings as SettingsIcon,
  Globe,
  Users,
  Link2,
  AlertTriangle,
  Shield,
  ExternalLink,
  Info,
  Lightbulb,
  ChevronDown,
  MessageCircle,
  Youtube,
  Cloud,
} from 'lucide-react';
import { api } from '@/lib/api';
import { FadeIn } from '@/components/shared/PageTransition';
import { useViewport } from '@/contexts/ViewportContext';
import { useLang } from '@/contexts/LangContext';

const DATE_FORMATS = [
  'English (United States)',
  'English (United Kingdom)',
  'Arabic (Saudi Arabia)',
  'Arabic (United Arab Emirates)',
];

const STUDENT_ROLES = ['Student', 'Guest Student'];
const TEACHER_ROLES = ['Teacher', 'Assistant Teacher'];
const TEACHER_PERMS = ['Standard Teacher', 'Lead Teacher', 'Read Only'];

const INTEGRATION_META = {
  Sentry: { icon: AlertTriangle, bg: '#1A1A2E', color: '#fff' },
  WhatsApp: { icon: MessageCircle, bg: '#25D366', color: '#fff' },
  YouTube: { icon: Youtube, bg: '#FF0000', color: '#fff' },
  Dropbox: { icon: Cloud, bg: '#0061FF', color: '#fff' },
};

function SettingsCard({ icon: Icon, iconBg, iconColor, title, headerAction, children, className = '' }) {
  return (
    <div className={`card-soft p-5 flex flex-col ${className}`}>
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: `${iconBg}18`, color: iconColor }}
          >
            <Icon size={16} style={{ color: iconColor }} />
          </div>
          <h2 className="font-bold text-base">{title}</h2>
        </div>
        {headerAction}
      </div>
      {children}
    </div>
  );
}

function ToggleSwitch({ checked, onChange, label, desc }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5 border-b border-[var(--outline)]/25 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-snug">{label}</p>
        {desc && <p className="text-xs text-[var(--ink-muted)] mt-0.5 leading-relaxed">{desc}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        dir="ltr"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
          checked ? 'bg-[#4CAF50]' : 'bg-[#BDBDBD]'
        }`}
      >
        <span
          className={`pointer-events-none absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-[left] duration-200 ease-in-out ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}

function SegmentControl({ value, options, onChange }) {
  return (
    <div className="flex rounded-lg border border-[var(--outline)]/40 overflow-hidden">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`flex-1 py-2 text-xs font-semibold transition-colors ${
            value === opt.value
              ? 'bg-[#E8F5E9] text-[#2E7D32]'
              : 'bg-transparent text-[var(--ink-muted)] hover:bg-[var(--surface-container-low)]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function SelectField({ value, onChange, options }) {
  return (
    <div className="relative">
      <select
        className="input-field text-sm appearance-none pr-9 w-full"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="absolute top-1/2 -translate-y-1/2 end-3 text-[var(--ink-soft)] pointer-events-none"
      />
    </div>
  );
}

function IntegrationRow({ item }) {
  const meta = INTEGRATION_META[item.name] || { icon: Link2, bg: '#607D8B', color: '#fff' };
  const Icon = meta.icon;
  return (
    <div className="flex items-center gap-3 py-3 border-b border-[var(--outline)]/20 last:border-0">
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: meta.bg, color: meta.color }}
      >
        <Icon size={16} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold">{item.name}</p>
        <p className="text-xs text-[var(--ink-muted)]">{item.desc}</p>
      </div>
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2E7D32] shrink-0">
        <span className="w-2 h-2 rounded-full bg-[#4CAF50]" />
        {item.status}
      </span>
    </div>
  );
}

function formatLastSaved() {
  return new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export default function SettingsPage() {
  const { t } = useTranslation();
  const { isMobile } = useViewport();
  const { applyFromSettings } = useLang();
  const { data } = useSWR('settings', api.settings);
  const [defaults, setDefaults] = useState({});
  const [language, setLanguage] = useState({});
  const [roles, setRoles] = useState({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState('');

  useEffect(() => {
    if (!data) return;
    setDefaults(data.academy_defaults || {});
    setLanguage(data.language || {});
    setRoles(data.roles || {});
    setLastSaved(data.last_saved || '');
    setDirty(false);
  }, [data]);

  const markDirty = () => setDirty(true);

  const handleSave = async () => {
    setSaving(true);
    try {
      const savedAt = `Today, ${formatLastSaved().split(', ').slice(1).join(', ')}`;
      const updated = await api.saveSettings({
        academy_defaults: { ...defaults },
        language: { ...language },
        roles: { ...roles },
        last_saved: savedAt,
      });
      applyFromSettings(language);
      setLastSaved(updated.last_saved || savedAt);
      setDirty(false);
      await mutate('settings', updated, { revalidate: false });
      toast.success(t('settings.saved'));
    } catch (err) {
      toast.error(err?.message || t('settings.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  if (!data) return <div className="p-4">{t('common.loading')}</div>;

  return (
    <div
      className={isMobile ? 'px-4 py-5 pb-24' : 'academy-page-wide'}
      data-testid="settings-page"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className={isMobile ? 'text-xl font-bold mb-1' : 'academy-title mb-1'}>
            {t('settings.title')}
          </h1>
          <p className="text-sm text-[var(--ink-muted)]">{t('settings.subtitle')}</p>
        </div>
        <button
          type="button"
          className="btn-primary !text-xs shrink-0"
          disabled={saving}
          onClick={handleSave}
        >
          <Check size={14} /> {t('settings.saveChanges')}
        </button>
      </div>

      <FadeIn>
        <div className={`grid gap-4 shell-lg:gap-5 mb-5 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 shell-lg:grid-cols-3'}`}>
          <SettingsCard
            icon={SettingsIcon}
            iconBg="#4CAF50"
            iconColor="#2E7D32"
            title={t('settings.academyDefaults')}
          >
            <ToggleSwitch
              label={t('settings.newStudentApproval')}
              desc={t('settings.newStudentApprovalDesc')}
              checked={!!defaults.new_student_approval}
              onChange={(v) => {
                setDefaults((d) => ({ ...d, new_student_approval: v }));
                markDirty();
              }}
            />
            <ToggleSwitch
              label={t('settings.autoEnroll')}
              desc={t('settings.autoEnrollDesc')}
              checked={!!defaults.auto_enroll}
              onChange={(v) => {
                setDefaults((d) => ({ ...d, auto_enroll: v }));
                markDirty();
              }}
            />
            <ToggleSwitch
              label={t('settings.teacherApproval')}
              desc={t('settings.teacherApprovalDesc')}
              checked={!!defaults.teacher_approval}
              onChange={(v) => {
                setDefaults((d) => ({ ...d, teacher_approval: v }));
                markDirty();
              }}
            />
            <ToggleSwitch
              label={t('settings.lessonPreview')}
              desc={t('settings.lessonPreviewDesc')}
              checked={!!defaults.lesson_preview}
              onChange={(v) => {
                setDefaults((d) => ({ ...d, lesson_preview: v }));
                markDirty();
              }}
            />
          </SettingsCard>

          <SettingsCard
            icon={Globe}
            iconBg="#009688"
            iconColor="#00796B"
            title={t('settings.languageDefaults')}
          >
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-2">
                  {t('settings.primaryLanguage')}
                </label>
                <SegmentControl
                  value={language.primary || 'English'}
                  options={[
                    { value: 'English', label: t('settings.english') },
                    { value: 'Arabic', label: t('settings.arabic') },
                  ]}
                  onChange={(v) => {
                    const next = { ...language, primary: v };
                    setLanguage(next);
                    applyFromSettings(next);
                    markDirty();
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-2">
                  {t('settings.defaultDirection')}
                </label>
                <SegmentControl
                  value={language.direction || 'LTR'}
                  options={[
                    { value: 'LTR', label: t('settings.ltr') },
                    { value: 'RTL', label: t('settings.rtl') },
                  ]}
                  onChange={(v) => {
                    const next = { ...language, direction: v };
                    setLanguage(next);
                    applyFromSettings(next);
                    markDirty();
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-2">
                  {t('settings.datesNumbers')}
                </label>
                <SelectField
                  value={language.dates_format || DATE_FORMATS[0]}
                  options={DATE_FORMATS}
                  onChange={(v) => {
                    setLanguage((l) => ({ ...l, dates_format: v }));
                    markDirty();
                  }}
                />
              </div>
            </div>
          </SettingsCard>

          <SettingsCard
            icon={Users}
            iconBg="#FF9800"
            iconColor="#E65100"
            title={t('settings.roleDefaults')}
          >
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-2">
                  {t('settings.newStudentRole')}
                </label>
                <SelectField
                  value={roles.new_student_role || STUDENT_ROLES[0]}
                  options={STUDENT_ROLES}
                  onChange={(v) => {
                    setRoles((r) => ({ ...r, new_student_role: v }));
                    markDirty();
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-2">
                  {t('settings.newTeacherRole')}
                </label>
                <SelectField
                  value={roles.new_teacher_role || TEACHER_ROLES[0]}
                  options={TEACHER_ROLES}
                  onChange={(v) => {
                    setRoles((r) => ({ ...r, new_teacher_role: v }));
                    markDirty();
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--ink-muted)] mb-2">
                  {t('settings.teacherDefaultPerm')}
                </label>
                <SelectField
                  value={roles.teacher_default_perm || TEACHER_PERMS[0]}
                  options={TEACHER_PERMS}
                  onChange={(v) => {
                    setRoles((r) => ({ ...r, teacher_default_perm: v }));
                    markDirty();
                  }}
                />
              </div>
            </div>
            <p className="flex items-start gap-2 text-xs text-[var(--ink-muted)] mt-4 pt-3 border-t border-[var(--outline)]/20">
              <Info size={14} className="shrink-0 mt-0.5 text-[var(--ink-soft)]" />
              {t('settings.rolesDesc')}
            </p>
          </SettingsCard>
        </div>

        <div className={`grid gap-4 shell-lg:gap-5 mb-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 shell-lg:grid-cols-5'}`}>
          <SettingsCard
            icon={Link2}
            iconBg="#009688"
            iconColor="#00796B"
            title={t('settings.integrationStatus')}
            className={isMobile ? '' : 'shell-lg:col-span-2'}
          >
            <div>
              {(data.integrations || []).map((item) => (
                <IntegrationRow key={item.name} item={item} />
              ))}
            </div>
            <div className="flex items-center gap-2 mt-4 p-3 rounded-lg bg-[#E8F5E9] border border-[#C8E6C9]">
              <Check size={16} className="text-[#2E7D32] shrink-0" />
              <p className="text-xs text-[#2E7D32] font-medium">{t('settings.allWorking')}</p>
            </div>
          </SettingsCard>

          <SettingsCard
            icon={AlertTriangle}
            iconBg="#F44336"
            iconColor="#C62828"
            title={t('settings.recentFailures')}
            className={isMobile ? '' : 'md:col-span-2 shell-lg:col-span-3'}
            headerAction={
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-pink)] hover:underline shrink-0"
              >
                {t('settings.viewAllSentry')}
                <ExternalLink size={12} />
              </button>
            }
          >
            {!isMobile ? (
              <div className="overflow-x-auto -mx-1">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[10px] font-bold uppercase text-[var(--ink-soft)] tracking-wide">
                      <th className="text-start pb-3 pe-4 font-bold">{t('settings.issue')}</th>
                      <th className="text-start pb-3 pe-4 font-bold">{t('settings.environment')}</th>
                      <th className="text-start pb-3 pe-4 font-bold">{t('settings.lastSeen')}</th>
                      <th className="text-end pb-3 font-bold">{t('settings.action')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.recent_failures || []).map((f) => (
                      <tr key={f.id} className="border-t border-[var(--outline)]/20">
                        <td className="py-3 pe-4 font-medium text-sm">{f.issue}</td>
                        <td className="py-3 pe-4">
                          <span className="pill pill-warn !text-[10px]">{f.env}</span>
                        </td>
                        <td className="py-3 pe-4 text-[var(--ink-muted)] text-xs whitespace-nowrap">
                          {f.when}
                        </td>
                        <td className="py-3 text-end">
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-pink)] hover:underline"
                          >
                            {t('settings.viewInSentry')}
                            <ExternalLink size={11} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="space-y-3">
                {(data.recent_failures || []).map((f) => (
                  <div
                    key={f.id}
                    className="p-3 rounded-lg border border-[var(--outline)]/25 text-sm"
                  >
                    <p className="font-semibold mb-1">{f.issue}</p>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
                      <span className="pill pill-warn !text-[10px]">{f.env}</span>
                      <span>{f.when}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-start gap-2 mt-4 p-3 rounded-lg bg-[#FFF8E1] border border-[#FFE082]">
              <Lightbulb size={16} className="text-[#F9A825] shrink-0 mt-0.5" />
              <p className="text-xs text-[#5D4037] leading-relaxed">{t('settings.safe')}</p>
            </div>
          </SettingsCard>
        </div>

        <div
          className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-[var(--outline)]/30 ${
            isMobile ? '' : ''
          }`}
        >
          <p className="flex items-center gap-2 text-xs text-[var(--ink-muted)]">
            <Shield size={16} className="text-[#4CAF50] shrink-0" />
            {t('settings.footerSafe')}
          </p>
          <div className="flex items-center gap-3 text-xs">
            <span className="text-[var(--ink-muted)]">
              {t('settings.lastSaved')}: {lastSaved || data.last_saved}
            </span>
            <span
              className={`pill !text-[10px] ${
                dirty ? 'pill-warn' : 'pill-success'
              }`}
            >
              {dirty ? t('settings.unsaved') : t('settings.allSaved')}
            </span>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
