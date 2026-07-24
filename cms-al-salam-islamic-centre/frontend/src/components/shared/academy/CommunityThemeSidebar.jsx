import React, { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Image as ImageIcon,
  Upload,
  Landmark,
  Users,
  BookOpen,
  Languages,
  Heart,
  Star,
} from 'lucide-react';
import { colorFor } from '@/lib/colors';
import { themeBannerFor } from '@/lib/assets';
import { CommunityLogoBadge } from '@/components/shared/CommunityArtwork';

const ICONS = [
  { id: 'mosque', Icon: Landmark, label: 'Mosque' },
  { id: 'users', Icon: Users, label: 'Users' },
  { id: 'book', Icon: BookOpen, label: 'Book' },
  { id: 'language', Icon: Languages, label: 'Language' },
  { id: 'heart', Icon: Heart, label: 'Heart' },
  { id: 'star', Icon: Star, label: 'Star' },
];

export default function CommunityThemeSidebar({
  form,
  patchForm,
  colorOptions,
  isLoading = false,
  compact = false,
}) {
  const { t } = useTranslation();
  const fileRef = useRef(null);
  const cc = colorFor(form.color);

  const onLogoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        patchForm({ logo: reader.result });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const clearLogo = () => patchForm({ logo: '' });

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      <div className="card-soft p-5">
        <h3 className="font-bold text-base mb-1">Icon</h3>
        <p className="text-xs text-[var(--ink-muted)] mb-3">Pick a reusable icon for this community.</p>
        <div className="grid grid-cols-3 gap-2">
          {ICONS.map(({ id, Icon, label }) => {
            const active = (form.icon || 'mosque') === id;
            return (
              <button
                key={id}
                type="button"
                disabled={isLoading}
                onClick={() => patchForm({ icon: id })}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs transition-all ${
                  active
                    ? 'border-[var(--brand-pink)] bg-[var(--brand-sage-tint)]'
                    : 'border-[var(--outline)] hover:border-[var(--brand-sage)]'
                }`}
                aria-label={label}
              >
                <Icon size={20} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card-soft p-5">
        <h3 className="font-bold text-base mb-1">{t('community.themeLabel')}</h3>
        <p className="text-xs text-[var(--ink-muted)] mb-4">{t('community.themeHint')}</p>
        <div
          className={`relative overflow-hidden rounded-xl mb-4 ${compact ? 'h-20' : 'h-28'}`}
          style={{ backgroundColor: `${cc.soft}99` }}
        >
          <img
            src={themeBannerFor(form.color)}
            alt=""
            className="community-artwork__illustration w-full h-full object-cover"
            decoding="async"
          />
          <div className="absolute top-3 left-3">
            <CommunityLogoBadge
              logoSrc={form.logo}
              accent={cc.accent}
              size="cardCompact"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          {colorOptions.map((color) => {
            const theme = colorFor(color);
            return (
              <button
                key={color}
                type="button"
                onClick={() => patchForm({ color })}
                disabled={isLoading}
                aria-label={color}
                className={`w-10 h-10 rounded-full border-2 transition-all ${
                  form.color === color ? 'border-[var(--brand-pink)] scale-110' : 'border-transparent'
                }`}
                style={{ background: theme.soft, boxShadow: `inset 0 0 0 2px ${theme.accent}44` }}
              />
            );
          })}
        </div>
      </div>

      <div className="card-soft p-5">
        <h3 className="font-bold text-base mb-1">{t('community.logoLabel')}</h3>
        <p className="text-xs text-[var(--ink-muted)] mb-4">{t('community.logoHint')}</p>
        <div className="flex items-center gap-4">
          <CommunityLogoBadge logoSrc={form.logo} accent={cc.accent} size="detail" />
          <div className="flex flex-col gap-2 min-w-0">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={onLogoChange}
              disabled={isLoading}
            />
            <button
              type="button"
              className="btn-outline-soft !text-xs !py-2"
              disabled={isLoading}
              onClick={() => fileRef.current?.click()}
            >
              <Upload size={12} /> {t('community.uploadLogo')}
            </button>
            {form.logo && (
              <button
                type="button"
                className="text-xs text-[var(--ink-muted)] hover:text-[var(--brand-pink)] text-left"
                disabled={isLoading}
                onClick={clearLogo}
              >
                {t('community.removeLogo')}
              </button>
            )}
          </div>
        </div>
        {!form.logo && (
          <p className="text-xs text-[var(--ink-soft)] mt-3 flex items-center gap-1.5">
            <ImageIcon size={12} />
            {t('community.logoOptional')}
          </p>
        )}
      </div>
    </div>
  );
}
