import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Save,
  Send,
  Plus,
  GripVertical,
  Edit,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  BookOpen,
  Lock,
} from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedCommunityName } from '@/lib/community';
import { localizedCourseName } from '@/lib/course';
import { colorFor } from '@/lib/colors';
import { useCommunityBuilder } from '@/hooks/useCommunityBuilder';
import CommunityThemeSidebar from '@/components/shared/academy/CommunityThemeSidebar';
import { EditorTranslationHint } from '@/components/shared/EditorTranslationHint';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

export default function CommunityBuilderDesktop() {
  const { communityId: communityIdParam } = useParams();
  const { t, i18n } = useTranslation();
  const {
    context,
    form,
    patchForm,
    moveCourse,
    orderedCourses,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    addCourse,
    saving,
    feedback,
    isLoading,
    error,
    isDirty,
    isNew,
    languageOptions,
    genderOptions,
    colorOptions,
    communityId,
  } = useCommunityBuilder(communityIdParam);

  const communityDetailLink = isNew
    ? '/academy/communities'
    : `/academy/communities/${communityId}`;
  const communityLabel = isNew
    ? t('community.addCommunityBreadcrumb')
    : localizedCommunityName(context?.community, i18n.language) || form.name || t('common.loading');

  const feedbackText =
    feedback?.action === 'publish'
      ? t('editor.publishedSuccess')
      : feedback?.action === 'draft'
        ? t('editor.draftSaved')
        : feedback?.action === 'error'
          ? t('editor.saveError')
          : null;

  const saveDisabled = saving || isLoading || (!!form.name.trim() && !isDirty);
  const addCourseDisabled = saving || isLoading;
  const nameRequiredFeedback = feedback?.message === 'name_required';
  const resolvedCommunityId = isNew ? communityId : communityId;

  if (error && !isLoading) {
    return (
      <div className="academy-page">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  if (isLoading && !context && !form.name) {
    return <div className="academy-page">{t('common.loading')}</div>;
  }

  return (
    <div className="academy-page" data-testid="community-builder-desktop">
      <UnsavedChangesGuard
        isDirty={isDirty}
        saving={saving}
        onSaveDraft={saveDraftStay}
        onPublish={publishStay}
      />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-5 shell-lg:mb-8">
        <div className="min-w-0">
          <Breadcrumb
            items={[
              { label: t('nav.communities'), to: '/academy/communities' },
              ...(isNew
                ? [{ label: t('community.addCommunityBreadcrumb') }]
                : [
                    { label: communityLabel, to: communityDetailLink },
                    { label: t('community.manageBreadcrumb') },
                  ]),
            ]}
          />
          <h1 className="academy-title mt-3 shell-lg:mt-4 mb-1">
            {isNew ? t('community.addCommunityTitle') : t('community.manageTitle')}
          </h1>
          <p className="academy-subtitle">
            {isNew ? t('community.addCommunitySubtitle') : t('community.manageSubtitle')}
          </p>
          {feedbackText && (
            <p className="text-sm text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
          )}
        </div>
        <div className="flex gap-3 shrink-0 flex-wrap">
          <button type="button" className="btn-outline-soft !px-6 !py-2.5" disabled={saveDisabled} onClick={saveDraft}>
            <Save size={14} /> {t('common.saveDraft')}
          </button>
          <button type="button" className="btn-wine !px-6 !py-2.5" disabled={saveDisabled} onClick={publish}>
            <Send size={14} /> {isNew ? t('community.createCommunity') : t('common.publish')}
          </button>
        </div>
      </div>

      <p className="text-sm text-[var(--ink-muted)] mb-6 px-4 py-3 rounded-xl bg-[var(--surface-container-low)] border border-[var(--outline)]/30">
        {t('community.contentOptionalHint')}
      </p>

      <div className="academy-split">
        <div className="min-w-0 space-y-6">
          <FadeIn delay={0.05}>
            <div className="card-soft p-6 space-y-5">
              <h2 className="font-bold text-base">{t('community.details')}</h2>
              <EditorTranslationHint />
              <div data-field="community-name" className="rounded-xl">
                <label className="block text-sm font-medium mb-1">
                  {t('community.nameLabel')} <span className="text-[var(--brand-pink)]">*</span>
                </label>
                <input
                  value={form.name}
                  onChange={(e) => patchForm({ name: e.target.value })}
                  className="input-field"
                  disabled={isLoading}
                  data-testid="community-name-input"
                  aria-invalid={nameRequiredFeedback}
                />
                {nameRequiredFeedback && (
                  <p className="mt-2 text-xs font-medium text-[var(--brand-pink)]" role="alert">
                    {t('community.nameRequiredForCourse')}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('community.descriptionLabel')}</label>
                <textarea
                  value={form.description}
                  onChange={(e) => patchForm({ description: e.target.value.slice(0, 500) })}
                  className="input-field resize-none h-24"
                  disabled={isLoading}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('community.languageLabel')}</label>
                  <select
                    value={form.language}
                    onChange={(e) => patchForm({ language: e.target.value })}
                    className="input-field text-sm"
                    disabled={isLoading}
                  >
                    {languageOptions.map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('community.genderLabel')}</label>
                  <select
                    value={form.gender}
                    onChange={(e) => patchForm({ gender: e.target.value })}
                    className="input-field text-sm"
                    disabled={isLoading}
                  >
                    {genderOptions.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('community.inviteLink')}</label>
                <input
                  value={form.invite_link}
                  onChange={(e) => patchForm({ invite_link: e.target.value })}
                  className="input-field text-sm"
                  disabled={isLoading}
                  placeholder="https://markazalsalam.academy/join/..."
                />
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="card-soft overflow-hidden">
              <div className="px-5 py-4 border-b border-[var(--outline)]/40 bg-white flex items-center justify-between gap-3">
                <h2 className="font-bold text-base">
                  {t('community.coursesIn')} ({orderedCourses.length})
                </h2>
                <button
                  type="button"
                  className="btn-primary !py-1.5 !px-3 !text-xs"
                  disabled={addCourseDisabled}
                  onClick={addCourse}
                >
                  <Plus size={14} /> {t('courses.add')}
                </button>
              </div>
              <div className="divide-y divide-[var(--outline)]/30">
                {orderedCourses.map((c, idx) => {
                  const cc = colorFor(c.color);
                  return (
                    <div
                      key={c.id}
                      className="flex flex-wrap items-center gap-3 px-4 py-4 hover:bg-[var(--surface-container-low)]/50 transition-colors group lg:flex-nowrap lg:gap-4"
                    >
                      <GripVertical size={16} className="text-[var(--outline-strong)] opacity-40 shrink-0" />
                      <div
                        className="w-11 h-11 font-bold rounded-xl flex items-center justify-center text-sm shrink-0"
                        style={{ background: `${cc.soft}99`, color: cc.accent }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </div>
                      <div className="flex-1 min-w-[10rem]">
                        <h3 className="font-bold text-sm leading-snug">{localizedCourseName(c, i18n.language)}</h3>
                        <p className="text-xs text-[var(--ink-muted)] mt-1 line-clamp-1">{c.description}</p>
                      </div>
                      <StatusPill status={c.status} className="shrink-0" />
                      <div className="flex items-center gap-1 shrink-0">
                        <button type="button" className="btn-outline-soft !p-1.5 !text-xs" disabled={idx === 0} onClick={() => moveCourse(c.id, 'up')}>
                          <ArrowUp size={12} />
                        </button>
                        <button type="button" className="btn-outline-soft !p-1.5 !text-xs" disabled={idx === orderedCourses.length - 1} onClick={() => moveCourse(c.id, 'down')}>
                          <ArrowDown size={12} />
                        </button>
                      </div>
                      {!isNew && (
                        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto sm:ml-auto">
                          <Link
                            to={`/academy/communities/${resolvedCommunityId}/courses/${c.id}/builder`}
                            className="btn-outline-soft !py-1.5 !px-3 !text-xs"
                          >
                            <Edit size={11} /> {t('common.edit')}
                          </Link>
                          <Link
                            to={`/academy/communities/${resolvedCommunityId}/courses/${c.id}`}
                            className="btn-primary !py-1.5 !px-3 !text-xs"
                          >
                            {t('common.open')} <ArrowRight size={12} />
                          </Link>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {!orderedCourses.length && (
                <div className="px-5 py-10 text-center space-y-3 bg-[var(--surface-container-low)]/25">
                  <p className="text-sm text-[var(--ink-muted)]">{t('community.noCoursesYet')}</p>
                  <p className="text-xs text-[var(--ink-soft)] max-w-sm mx-auto">
                    {t('community.contentOptionalHint')}
                  </p>
                  <button type="button" className="btn-primary !py-2 !px-4 !text-xs" disabled={addCourseDisabled} onClick={addCourse}>
                    <Plus size={14} /> {t('courses.add')}
                  </button>
                </div>
              )}
              <div className="px-5 py-4 border-t border-[var(--outline)]/40 flex items-center justify-center text-sm text-[var(--ink-muted)] gap-2 bg-[var(--surface-container-low)]/30">
                <Lock size={13} />
                {t('community.reorderHint')}
              </div>
            </div>
          </FadeIn>
        </div>

        <FadeIn delay={0.15} className="min-w-0">
          <CommunityThemeSidebar
            form={form}
            patchForm={patchForm}
            colorOptions={colorOptions}
            isLoading={isLoading}
          />
          <div className="card-soft p-5 mt-5">
            <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
              <BookOpen size={14} className="text-[var(--brand-sage)]" />
              {orderedCourses.length} {t('communities.courses')}
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
