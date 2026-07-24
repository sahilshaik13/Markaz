import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, Send, ChevronLeft } from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';
import { colorFor } from '@/lib/colors';
import { localizedCommunityName } from '@/lib/community';
import { useCommunityEditor } from '@/hooks/useCommunityEditor';

export default function CommunityEditorMobile() {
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
      <div className="px-4 py-6">
        <p className="text-[var(--brand-pink)]">{error.message || t('common.noResults')}</p>
      </div>
    );
  }

  if (isLoading && !form.name) {
    return <div className="px-4 py-6">{t('common.loading')}</div>;
  }

  return (
    <div className="pb-24" data-testid="community-editor-mobile">
      <div className="px-4 py-4 bg-[var(--surface-container-low)]">
        <Link to={communityLink} className="inline-flex items-center gap-1 text-sm text-[var(--brand-pink)] mb-2">
          <ChevronLeft size={14} /> {t('common.back')}
        </Link>
        <h1 className="text-xl font-bold">{t('community.editTitle')}</h1>
        <p className="text-xs text-[var(--ink-muted)]">
          {context?.community
            ? localizedCommunityName(context.community, i18n.language)
            : t('community.editSubtitle')}
        </p>
        {feedbackText && (
          <p className="text-xs text-[var(--brand-sage)] mt-2 font-medium">{feedbackText}</p>
        )}
      </div>

      <FadeIn delay={0.08} className="px-4 mt-4 space-y-4">
        <div className="card-soft p-4 space-y-3">
          <h2 className="font-bold text-sm">{t('community.details')}</h2>
          <div>
            <label className="block text-xs font-medium mb-1">{t('community.nameLabel')}</label>
            <input value={form.name} onChange={(e) => patchForm({ name: e.target.value })} className="input-field text-sm" data-field="community-name" disabled={isLoading} />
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
            <input value={form.invite_link} onChange={(e) => patchForm({ invite_link: e.target.value })} className="input-field text-sm" disabled={isLoading} />
          </div>
          <div>
            <label className="block text-xs font-medium mb-2">{t('community.colorLabel')}</label>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((color) => {
                const cc = colorFor(color);
                return (
                  <button key={color} type="button" onClick={() => patchForm({ color })} className={`w-8 h-8 rounded-full border-2 ${form.color === color ? 'border-[var(--brand-pink)]' : 'border-transparent'}`} style={{ background: cc.soft }} />
                );
              })}
            </div>
          </div>
        </div>
      </FadeIn>

      <div className="px-4 mt-6 flex gap-2 sticky bottom-20">
        <button type="button" className="btn-outline-soft flex-1 !py-3" disabled={saving || isLoading || (!!form.name.trim() && !isDirty)} onClick={saveDraft}>
          <Save size={14} /> {t('common.saveDraft')}
        </button>
        <button type="button" className="btn-wine flex-1 !py-3" disabled={saving || isLoading || (!!form.name.trim() && !isDirty)} onClick={publish}>
          <Send size={14} /> {t('common.publish')}
        </button>
      </div>
    </div>
  );
}
