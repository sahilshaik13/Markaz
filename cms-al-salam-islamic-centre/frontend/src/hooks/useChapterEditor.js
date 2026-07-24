import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];

function chapterToForm(chapter) {
  return {
    name: chapter.name || '',
    description: chapter.description || '',
    status: chapter.status || 'Draft',
    test_id: chapter.test_id ?? null,
    lesson_order: (chapter.lessons || []).map((l) => l.id),
  };
}

export function useChapterEditor(chapterId) {
  const { courseId, communityId } = useParams();
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(
    () => ['chapterContext', chapterId, courseId],
    [chapterId, courseId]
  );

  const { data: context, isLoading, error } = useSWR(
    chapterId && chapterId !== 'new' ? swrKey : null,
    () => api.chapterContext(chapterId, courseId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'Draft',
    test_id: null,
    lesson_order: [],
  });
  const [savedForm, setSavedForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const isDirty = useMemo(() => isFormDirty(form, savedForm), [form, savedForm]);

  const attachedTest = useMemo(() => {
    if (!form.test_id) return null;
    return (
      context?.availableTests?.find((t) => t.id === form.test_id) ||
      (context?.test?.id === form.test_id ? context.test : null)
    );
  }, [context?.availableTests, context?.test, form.test_id]);

  useEffect(() => {
    if (chapterId === 'new' && communityId && courseId) {
      navigate(
        `/academy/communities/${communityId}/courses/${courseId}/chapters/new/builder`,
        { replace: true }
      );
    }
  }, [chapterId, communityId, courseId, navigate]);

  useEffect(() => {
    snapshotReady.current = false;
    setForm({
      name: '',
      description: '',
      status: 'Draft',
      test_id: null,
      lesson_order: [],
    });
    setSavedForm(null);
    setFeedback(null);
  }, [chapterId, courseId]);

  useEffect(() => {
    if (!context?.chapter || snapshotReady.current) return;
    snapshotReady.current = true;
    const initial = chapterToForm(context.chapter);
    setForm(initial);
    setSavedForm(initial);
  }, [context]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const save = useCallback(
    async (action, options = {}) => {
      const { returnAfterSave = true } = options;
      if (!form.name.trim()) {
        setFeedback({ action: 'error', message: 'name_required' });
        scrollToRequiredField('chapter-name');
        return null;
      }
      if (!chapterId || chapterId === 'new' || !isFormDirty(form, savedForm)) {
        return chapterId || null;
      }
      setSaving(true);
      setFeedback(null);
      try {
        await api.saveChapter(chapterId, courseId, form, action);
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
        await mutate(['chapter', chapterId]);
        if (context?.course?.id || courseId) {
          await mutate(['course', context?.course?.id || courseId]);
        }
        if (returnAfterSave) {
          scheduleReturnAfterSave(navigate);
        }
        return chapterId;
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
        return null;
      } finally {
        setSaving(false);
      }
    },
    [chapterId, context?.course?.id, courseId, form, navigate, savedForm, swrKey]
  );

  const saveDraft = useCallback(() => save('draft'), [save]);
  const publish = useCallback(() => save('publish'), [save]);
  const saveDraftStay = useCallback(() => save('draft', { returnAfterSave: false }), [save]);
  const publishStay = useCallback(() => save('publish', { returnAfterSave: false }), [save]);

  return {
    context,
    form,
    patchForm,
    attachedTest,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    saving,
    feedback,
    isLoading,
    error: chapterId === 'new' ? null : error,
    isDirty,
    statusOptions: STATUS_OPTIONS,
    chapterId,
    courseId,
  };
}
