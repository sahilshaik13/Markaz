import React from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send } from 'lucide-react';
import { Breadcrumb } from '@/components/shared/Breadcrumb';
import CommunityFormDesktop from '@/components/shared/academy/CommunityFormDesktop';
import { localizedCommunityName } from '@/lib/community';
import { useCommunityEditor } from '@/hooks/useCommunityEditor';

export default function CommunityEditorDesktop() {
  const { communityId } = useParams();
  const { t, i18n } = useTranslation();
  const {
    context,
    form,
    patchForm,
    saveDraft,
    publish,
    saving,
    feedback,
    isLoading,
    error,
    isDirty,
    languageOptions,
    genderOptions,
    colorOptions,
  } = useCommunityEditor(communityId);

  const communityName =
    localizedCommunityName(context?.community, i18n.language) || form.name || t('common.loading');
  const communityLink = `/academy/communities/${communityId}`;

  const feedbackText =
    feedback?.action === 'publish'
      ? t('editor.publishedSuccess')
      : feedback?.action === 'draft'
        ? t('editor.draftSaved')
        : feedback?.action === 'error'
          ? t('editor.saveError')
          : null;

  if (error) {
    return (
      <div className="academy-page">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  if (isLoading && !form.name) {
    return <div className="academy-page">{t('common.loading')}</div>;
  }

  return (
    <div className="academy-page" data-testid="community-editor-desktop">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-8">
        <div>
          <Breadcrumb
            items={[
              { label: t('nav.communities'), to: '/academy/communities' },
              { label: communityName, to: communityLink },
              { label: t('community.editBreadcrumb') },
            ]}
          />
          <h1 className="academy-title mt-4 mb-1">{t('community.editTitle')}</h1>
          <p className="text-[var(--ink-muted)]">{t('community.editSubtitle')}</p>
          {feedbackText && (
            <p className="text-sm text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
          )}
        </div>
        <div className="flex gap-3 shrink-0 flex-wrap">
          <button
            type="button"
            className="btn-outline-soft !px-6 !py-2.5"
            disabled={saving || isLoading || (!!form.name.trim() && !isDirty)}
            onClick={saveDraft}
          >
            <Save size={14} /> {t('common.saveDraft')}
          </button>
          <button
            type="button"
            className="btn-wine !px-6 !py-2.5"
            disabled={saving || isLoading || (!!form.name.trim() && !isDirty)}
            onClick={publish}
          >
            <Send size={14} /> {t('common.publish')}
          </button>
        </div>
      </div>

      <CommunityFormDesktop
        t={t}
        form={form}
        patchForm={patchForm}
        isLoading={isLoading}
        languageOptions={languageOptions}
        genderOptions={genderOptions}
        colorOptions={colorOptions}
      />
    </div>
  );
}
