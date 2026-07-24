import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { requireFields } from '@/lib/scrollToRequiredField';

const emptyForm = {
  name: '',
  type: 'Video',
  bunny_video_id: '',
  materials: [],
  description: '',
  status: 'Draft',
  test_id: null,
};

function lessonToForm(lesson, context) {
  return {
    name: lesson.name || '',
    type: lesson.type || 'Video',
    bunny_video_id: lesson.bunny_video_id || '',
    materials: Array.isArray(lesson.materials) ? lesson.materials : [],
    description: lesson.description || '',
    status: lesson.status || 'Draft',
    test_id: lesson.test_id ?? context?.test?.id ?? null,
  };
}

export function useLessonEditor(lessonId) {
  const [searchParams] = useSearchParams();
  const chapterId = searchParams.get('chapter') || '';
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(
    () => ['lessonContext', lessonId, chapterId],
    [lessonId, chapterId]
  );
  const { data: context, isLoading, error } = useSWR(
    lessonId && lessonId !== 'new' ? swrKey : null,
    () => api.lessonContext(lessonId, chapterId)
  );

  const [form, setForm] = useState(emptyForm);
  const [savedForm, setSavedForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const isDirty = useMemo(
    () => isFormDirty(form, savedForm),
    [form, savedForm]
  );

  useEffect(() => {
    snapshotReady.current = false;
    setForm(emptyForm);
    setSavedForm(null);
    setFeedback(null);
  }, [lessonId, chapterId]);

  useEffect(() => {
    if (!context?.lesson || snapshotReady.current) return;
    snapshotReady.current = true;
    const initial = lessonToForm(context.lesson, context);
    setForm(initial);
    setSavedForm(initial);
  }, [context]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const save = useCallback(
    async (action, options = {}) => {
      const { returnAfterSave = true } = options;
      const missing = requireFields([
        { key: 'lesson-name', ok: Boolean(form.name.trim()) },
        {
          key: 'lesson-bunny',
          ok: form.type !== 'Video' || Boolean(form.bunny_video_id?.trim()),
        },
        { key: 'lesson-description', ok: Boolean(form.description.trim()) },
      ]);
      if (missing) {
        setFeedback({ action: 'error', message: 'name_required' });
        return null;
      }
      if (!isFormDirty(form, savedForm)) return lessonId || null;
      setSaving(true);
      setFeedback(null);
      try {
        await api.saveLesson(lessonId, chapterId, form, action);
        const nextForm = {
          ...form,
          status: action === 'publish' ? 'Published' : 'Draft',
        };
        flushSync(() => {
          setForm(nextForm);
          setSavedForm(nextForm);
        });
        setFeedback({ action, at: Date.now() });
        await mutate(swrKey);
        if (returnAfterSave) {
          scheduleReturnAfterSave(navigate);
        }
        return lessonId;
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
        return null;
      } finally {
        setSaving(false);
      }
    },
    [chapterId, form, lessonId, navigate, savedForm, swrKey]
  );

  const saveDraft = useCallback(() => save('draft'), [save]);
  const publish = useCallback(() => save('publish'), [save]);
  const saveDraftStay = useCallback(() => save('draft', { returnAfterSave: false }), [save]);
  const publishStay = useCallback(() => save('publish', { returnAfterSave: false }), [save]);

  return {
    context,
    form,
    patchForm,
    setForm,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    saving,
    feedback,
    isLoading,
    error,
    chapterId,
    isDirty,
  };
}
