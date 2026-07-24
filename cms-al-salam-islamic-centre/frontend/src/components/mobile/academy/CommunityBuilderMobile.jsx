import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send, Plus, ChevronLeft, Edit, ArrowRight, ArrowUp, ArrowDown, BookOpen } from 'lucide-react';
import { StatusPill } from '@/components/shared/Pills';
import { FadeIn } from '@/components/shared/PageTransition';
import { localizedCourseName } from '@/lib/course';
import { colorFor } from '@/lib/colors';
import { useCommunityBuilder } from '@/hooks/useCommunityBuilder';
import CommunityThemeSidebar from '@/components/shared/academy/CommunityThemeSidebar';
import { UnsavedChangesGuard } from '@/components/shared/UnsavedChangesGuard';

export default function CommunityBuilderMobile() {
  const { communityId: communityIdParam } = useParams();
  const { t, i18n } = useTranslation();
  const {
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

  const communityDetailLink = isNew ? '/academy/communities' : `/academy/communities/${communityId}`;
  const saveDisabled = saving || isLoading || (!!form.name.trim() && !isDirty);
  const addCourseDisabled = saving || isLoading;
  const nameRequiredFeedback = feedback?.message === 'name_required';

  const feedbackText =
    feedback?.action === 'publish'
      ? t('editor.publishedSuccess')
      : feedback?.action === 'draft'
        ? t('editor.draftSaved')
        : feedback?.action === 'error'
          ? t('editor.saveError')
          : null;

  if (error && !isLoading) {
    return (
      <div className="px-4 py-6">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  if (isLoading && !form.name && !isNew) {
    return <div className="px-4 py-6">{t('common.loading')}</div>;
  }

  return (
    <div className="pb-24" data-testid="community-builder-mobile">
      <UnsavedChangesGuard
        isDirty={isDirty}
        saving={saving}
        onSaveDraft={saveDraftStay}
        onPublish={publishStay}
      />
      <div className="px-4 py-4 bg-[var(--surface-container-low)]">
        <Link to={communityDetailLink} className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-2">
          <ChevronLeft size={14} /> {t('common.back')}
        </Link>
        <h1 className="text-xl font-bold">{isNew ? t('community.addCommunityTitle') : t('community.manageTitle')}</h1>
        <p className="text-xs text-[var(--ink-muted)]">
          {isNew ? t('community.addCommunitySubtitle') : t('community.manageSubtitle')}
        </p>
        {feedbackText && (
          <p className="text-xs text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
        )}
      </div>

      <FadeIn delay={0.08} className="px-4 mt-4 space-y-4">
        <p className="text-xs text-[var(--ink-muted)] px-3 py-2.5 rounded-lg bg-[var(--surface-container-low)]">
          {t('community.contentOptionalHint')}
        </p>

        <div className="card-soft p-4 space-y-3">
          <h2 className="font-bold text-sm">{t('community.details')}</h2>
          <div data-field="community-name" className="rounded-xl">
            <label className="block text-xs font-medium mb-1">
              {t('community.nameLabel')} <span className="text-[var(--brand-pink)]">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => patchForm({ name: e.target.value })}
              className="input-field text-sm"
              data-testid="community-name-input"
              disabled={isLoading}
              aria-invalid={nameRequiredFeedback}
            />
            {nameRequiredFeedback && (
              <p className="mt-1.5 text-xs font-medium text-[var(--brand-pink)]" role="alert">
                {t('community.nameRequiredForCourse')}
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t('community.descriptionLabel')}</label>
            <textarea value={form.description} onChange={(e) => patchForm({ description: e.target.value.slice(0, 500) })} className="input-field resize-none h-20 text-sm" disabled={isLoading} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t('community.languageLabel')}</label>
            <select value={form.language} onChange={(e) => patchForm({ language: e.target.value })} className="input-field text-sm" disabled={isLoading}>
              {languageOptions.map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t('community.genderLabel')}</label>
            <select value={form.gender} onChange={(e) => patchForm({ gender: e.target.value })} className="input-field text-sm" disabled={isLoading}>
              {genderOptions.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{t('community.inviteLink')}</label>
            <input
              value={form.invite_link}
              onChange={(e) => patchForm({ invite_link: e.target.value })}
              className="input-field text-sm"
              disabled={isLoading}
            />
          </div>
        </div>

        <CommunityThemeSidebar
          form={form}
          patchForm={patchForm}
          colorOptions={colorOptions}
          isLoading={isLoading}
          compact
        />

        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">{t('community.coursesIn')} ({orderedCourses.length})</h3>
          <button type="button" className="btn-primary !py-1.5 !px-3 !text-xs" disabled={addCourseDisabled} onClick={addCourse}>
            <Plus size={12} /> {t('courses.add')}
          </button>
        </div>

        <div className="space-y-2">
          {orderedCourses.map((c, idx) => {
            const cc = colorFor(c.color);
            return (
              <div key={c.id} className="card-soft p-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg font-bold text-xs flex items-center justify-center shrink-0" style={{ background: `${cc.soft}99`, color: cc.accent }}>
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm truncate">{localizedCourseName(c, i18n.language)}</h4>
                    <StatusPill status={c.status} className="mt-1" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <button type="button" className="btn-outline-soft !p-1" disabled={idx === 0} onClick={() => moveCourse(c.id, 'up')}><ArrowUp size={12} /></button>
                    <button type="button" className="btn-outline-soft !p-1" disabled={idx === orderedCourses.length - 1} onClick={() => moveCourse(c.id, 'down')}><ArrowDown size={12} /></button>
                  </div>
                </div>
                {!isNew && (
                  <div className="flex gap-2 mt-3">
                    <Link to={`/academy/communities/${communityId}/courses/${c.id}/builder`} className="btn-outline-soft flex-1 !py-2 !text-xs !justify-center">
                      <Edit size={11} /> {t('common.manage')}
                    </Link>
                    <Link to={`/academy/communities/${communityId}/courses/${c.id}`} className="btn-primary flex-1 !py-2 !text-xs !justify-center">
                      {t('common.open')} <ArrowRight size={11} />
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
          {!orderedCourses.length && (
            <div className="card-soft p-6 text-center space-y-3">
              <BookOpen size={24} className="mx-auto text-[var(--ink-soft)]" />
              <p className="text-xs text-[var(--ink-muted)]">{t('community.noCoursesYet')}</p>
              <button type="button" className="btn-primary w-full !py-2 !text-xs" disabled={addCourseDisabled} onClick={addCourse}>
                <Plus size={12} /> {t('courses.add')}
              </button>
            </div>
          )}
        </div>
      </FadeIn>

      <div className="px-4 mt-6 flex gap-2 sticky bottom-20">
        <button type="button" className="btn-outline-soft flex-1 !py-3" disabled={saveDisabled} onClick={saveDraft}>
          <Save size={14} /> {t('common.saveDraft')}
        </button>
        <button type="button" className="btn-wine flex-1 !py-3" disabled={saveDisabled} onClick={publish}>
          <Send size={14} /> {isNew ? t('community.createCommunity') : t('common.publish')}
        </button>
      </div>
    </div>
  );
}
