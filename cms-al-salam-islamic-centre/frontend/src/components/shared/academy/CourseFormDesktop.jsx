import React from 'react';
import { Lock, Globe, Users } from 'lucide-react';
import { FadeIn } from '@/components/shared/PageTransition';
import { EditorTranslationHint } from '@/components/shared/EditorTranslationHint';
import { StatusPill, Avatar } from '@/components/shared/Pills';
import { colorFor } from '@/lib/colors';

function statusDesc(t, status) {
  if (status === 'Published') return t('lesson.statusPublished');
  if (status === 'Draft') return t('lesson.statusDraft');
  return t('lesson.statusScheduled');
}

export default function CourseFormDesktop({
  t,
  form,
  patchForm,
  isLoading,
  statusOptions,
  colorOptions,
  teachers = [],
  selectedTeacher,
}) {
  return (
    <div className="academy-split">
      <FadeIn delay={0.05} className="min-w-0">
        <div className="card-soft p-6 space-y-5">
          <h2 className="font-bold text-base">{t('course.details')}</h2>
          <EditorTranslationHint />
          <div>
            <label className="block text-sm font-medium mb-1">
              {t('course.nameLabel')} <span className="text-[var(--brand-pink)]">*</span>
            </label>
            <input
              value={form.name}
              onChange={(e) => patchForm({ name: e.target.value })}
              className="input-field"
              disabled={isLoading}
              data-testid="course-name-input"
              data-field="course-name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('course.descriptionLabel')}</label>
            <textarea
              value={form.description}
              onChange={(e) => patchForm({ description: e.target.value.slice(0, 500) })}
              className="input-field resize-none h-24"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-3">{t('course.publishStatus')}</label>
            <div className="flex items-center gap-8 flex-wrap">
              {statusOptions.map((s) => (
                <label key={s} className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="course-status"
                    checked={form.status === s}
                    onChange={() => patchForm({ status: s })}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="text-sm font-medium">{t(`common.${s.toLowerCase()}`)}</div>
                    <div className="text-xs text-[var(--ink-soft)]">{statusDesc(t, s)}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('course.teacherLabel')}</label>
              <select
                value={form.teacher_id || ''}
                onChange={(e) => patchForm({ teacher_id: e.target.value || null })}
                className="input-field text-sm"
                disabled={isLoading}
              >
                <option value="">{t('course.selectTeacher')}</option>
                {teachers.map((teacher) => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('course.passMarkLabel')}</label>
              <input
                type="number"
                min={0}
                max={100}
                value={form.pass_mark}
                onChange={(e) => patchForm({ pass_mark: Number(e.target.value) || 0 })}
                className="input-field text-sm"
                disabled={isLoading}
              />
            </div>
          </div>
        </div>
      </FadeIn>

      <FadeIn delay={0.1} className="min-w-0 space-y-5">
        <div className="card-soft p-5 overflow-hidden">
          <h3 className="font-bold text-base mb-5">{t('course.settings')}</h3>
          <div className="space-y-5">
            <div className="flex items-start gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[var(--brand-sage-tint)] text-[var(--brand-sage)] flex items-center justify-center shrink-0">
                <Lock size={16} />
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-sm mb-1">{t('course.unlockRule')}</h4>
                <p className="text-xs text-[var(--ink-muted)] mb-2 leading-relaxed">
                  {t('course.unlockRuleDesc')}
                </p>
                <span className="pill pill-success">{t('course.sequentialUnlock')}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 min-w-0 py-4 border-y border-[var(--outline)]/30">
              <div className="w-10 h-10 rounded-full bg-[var(--accent-teal-tint)] text-[var(--accent-teal)] flex items-center justify-center shrink-0">
                <Globe size={16} />
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-sm">{t('course.publishStatus')}</h4>
                <StatusPill status={form.status} className="mt-1.5" />
              </div>
            </div>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] flex items-center justify-center shrink-0">
                <Users size={16} />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-semibold text-sm">{t('course.courseAccess')}</h4>
                <span className="pill pill-info mt-1.5">{t('course.openEnrollment')}</span>
              </div>
            </div>
            {selectedTeacher && (
              <div className="flex items-center gap-3 min-w-0 pt-2">
                <Avatar
                  initials={selectedTeacher.initials}
                  color={selectedTeacher.avatar_color}
                  size={40}
                />
                <div className="min-w-0">
                  <h4 className="font-semibold text-sm">{t('course.assignedTeachers')}</h4>
                  <p className="text-xs text-[var(--ink-muted)] truncate">{selectedTeacher.name}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
