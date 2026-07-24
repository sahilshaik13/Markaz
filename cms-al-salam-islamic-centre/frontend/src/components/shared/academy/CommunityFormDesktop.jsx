import React from 'react';
import { UserCheck, Link as LinkIcon } from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';
import { EditorTranslationHint } from '@/components/shared/EditorTranslationHint';
import { colorFor } from '@/lib/colors';

export default function CommunityFormDesktop({
  t,
  form,
  patchForm,
  isLoading,
  languageOptions,
  genderOptions,
  colorOptions,
}) {
  return (
    <div className="academy-split">
      <FadeIn delay={0.05} className="min-w-0">
        <div className="card-soft p-6 space-y-5">
          <h2 className="font-bold text-base">{t('community.details')}</h2>
          <EditorTranslationHint />
          <div>
            <label className="block text-sm font-medium mb-1">
              {t('community.nameLabel')} <span className="text-[var(--brand-pink)]">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => patchForm({ name: e.target.value })}
              className="input-field"
              disabled={isLoading}
              data-testid="community-name-input"
              data-field="community-name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('community.descriptionLabel')}</label>
            <textarea
              value={form.description}
              onChange={(e) => patchForm({ description: e.target.value.slice(0, 500) })}
              className="input-field resize-none h-24"
              disabled={isLoading}
              placeholder={t('community.eligibilityQ')}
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
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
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
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">{t('community.colorLabel')}</label>
            <div className="flex flex-wrap gap-3">
              {colorOptions.map((color) => {
                const cc = colorFor(color);
                return (
                  <label key={color} className="cursor-pointer">
                    <input
                      type="radio"
                      name="community-color"
                      checked={form.color === color}
                      onChange={() => patchForm({ color })}
                      className="sr-only"
                    />
                    <span
                      className={`inline-flex w-9 h-9 rounded-full border-2 transition-all ${
                        form.color === color
                          ? 'border-[var(--brand-pink)] scale-110'
                          : 'border-transparent'
                      }`}
                      style={{ background: cc.soft, boxShadow: `inset 0 0 0 2px ${cc.accent}44` }}
                    />
                  </label>
                );
              })}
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

      <FadeIn delay={0.1} className="min-w-0 space-y-5">
        <div className="card-soft p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center">
              <UserCheck size={14} />
            </div>
            <h3 className="font-bold text-base">{t('community.eligibility')}</h3>
          </div>
          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
            {form.description || t('community.eligibilityQ')}
          </p>
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-[var(--outline)]/30 text-sm">
            <span className="text-[var(--ink-muted)]">{t('community.genderLabel')}</span>
            <span className="pill pill-success">{form.gender}</span>
          </div>
        </div>
        <div className="card-soft p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center">
              <LinkIcon size={14} />
            </div>
            <h3 className="font-bold text-base">{t('community.inviteLink')}</h3>
          </div>
          <p className="text-xs text-[var(--ink-muted)]">{t('community.inviteLinkDesc')}</p>
        </div>
      </FadeIn>
    </div>
  );
}
