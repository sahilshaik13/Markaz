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

export function useLessonBuilder() {
  const [searchParams] = useSearchParams();
  const chapterId = searchParams.get('chapter') || '';
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(() => ['lessonContext', 'new', chapterId], [chapterId]);
  const { data: context, isLoading, error } = useSWR(
    chapterId ? swrKey : null,
    () => api.lessonContext('new', chapterId)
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
  }, [chapterId]);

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
      if (!chapterId || !isFormDirty(form, savedForm)) return null;
      setSaving(true);
      setFeedback(null);
      try {
        const result = await api.saveLesson('new', chapterId, form, action);
        const nextForm = {
          ...form,
          status: action === 'publish' ? 'Published' : 'Draft',
        };
        flushSync(() => {
          setForm(nextForm);
          setSavedForm(nextForm);
        });
        setFeedback({ action, at: Date.now() });
        await mutate(['chapter', chapterId]);
        await mutate(['chapterContext', chapterId]);
        if (returnAfterSave) {
          scheduleReturnAfterSave(navigate);
        }
        return result?.id || true;
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
        return null;
      } finally {
        setSaving(false);
      }
    },
    [chapterId, form, navigate, savedForm]
  );

  const saveDraft = useCallback(() => save('draft'), [save]);
  const publish = useCallback(() => save('publish'), [save]);
  const saveDraftStay = useCallback(() => save('draft', { returnAfterSave: false }), [save]);
  const publishStay = useCallback(() => save('publish', { returnAfterSave: false }), [save]);

  const missingChapter = !chapterId;

  return {
    context,
    form,
    patchForm,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    saving,
    feedback,
    isLoading,
    error: missingChapter ? new Error('Chapter is required') : error,
    chapterId,
    isDirty,
  };
}
