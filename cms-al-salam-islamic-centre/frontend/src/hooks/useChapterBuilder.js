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

export function useChapterBuilder(chapterIdProp) {
  const { courseId, chapterId: chapterIdParam, communityId: communityIdParam } = useParams();
  const chapterId = chapterIdProp ?? chapterIdParam;
  const navigate = useNavigate();
  const snapshotReady = useRef(false);
  const isNew = chapterId === 'new';
  const swrKey = useMemo(
    () => ['chapterContext', chapterId, courseId],
    [chapterId, courseId]
  );

  const { data: context, isLoading, error } = useSWR(
    chapterId && (isNew ? courseId : true) ? swrKey : null,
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

  const lessonsById = useMemo(() => {
    const map = new Map();
    (context?.lessons || []).forEach((l) => map.set(l.id, l));
    return map;
  }, [context?.lessons]);

  const orderedLessons = useMemo(
    () => form.lesson_order.map((id) => lessonsById.get(id)).filter(Boolean),
    [form.lesson_order, lessonsById]
  );

  const attachedTest = useMemo(() => {
    if (!form.test_id) return null;
    return (
      context?.availableTests?.find((t) => t.id === form.test_id) ||
      (context?.test?.id === form.test_id ? context.test : null)
    );
  }, [context?.availableTests, context?.test, form.test_id]);

  const coursePath = useMemo(() => {
    const communityId =
      communityIdParam || context?.community?.id || context?.course?.community_id;
    return communityId && courseId
      ? `/academy/communities/${communityId}/courses/${courseId}`
      : null;
  }, [communityIdParam, context?.community?.id, context?.course?.community_id, courseId]);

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

  useEffect(() => {
    if (!context?.lessons?.length || !savedForm || isNew) return;
    setForm((prev) => {
      const known = new Set(prev.lesson_order);
      const added = context.lessons.map((l) => l.id).filter((id) => !known.has(id));
      if (!added.length) return prev;
      return { ...prev, lesson_order: [...prev.lesson_order, ...added] };
    });
  }, [context?.lessons, isNew, savedForm]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const moveLesson = useCallback((lessonId, direction) => {
    setForm((prev) => {
      const order = [...prev.lesson_order];
      const idx = order.indexOf(lessonId);
      if (idx < 0) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= order.length) return prev;
      [order[idx], order[swapIdx]] = [order[swapIdx], order[idx]];
      return { ...prev, lesson_order: order };
    });
  }, []);

  const save = useCallback(
    async (action, options = {}) => {
      const { force = false, returnAfterSave = false } = options;
      if (!form.name.trim()) {
        setFeedback({ action: 'error', message: 'name_required' });
        scrollToRequiredField('chapter-name');
        return null;
      }
      if (!chapterId) return null;
      if (!force && !isNew && !isFormDirty(form, savedForm)) return chapterId;
      if (isNew && !courseId) return null;

      setSaving(true);
      setFeedback(null);
      try {
        const result = await api.saveChapter(chapterId, courseId, form, action);
        const nextForm = {
          ...form,
          status: action === 'publish' ? 'Published' : 'Draft',
        };
        flushSync(() => {
          setForm(nextForm);
          setSavedForm(nextForm);
        });
        setFeedback({ action, at: Date.now() });

        const savedId = isNew && result?.id ? result.id : chapterId;
        const communityId =
          communityIdParam || context?.community?.id || context?.course?.community_id;

        if (isNew && savedId && savedId !== 'new' && communityId && courseId) {
          navigate(
            `/academy/communities/${communityId}/courses/${courseId}/chapters/${savedId}/builder`,
            { replace: true }
          );
        } else {
          await mutate(swrKey);
          if (!isNew) {
            await mutate(['chapter', chapterId]);
          }
        }
        if (context?.course?.id || courseId) {
          await mutate(['course', context?.course?.id || courseId]);
          await mutate(['courseContext', context?.course?.id || courseId]);
        }

        if (returnAfterSave) {
          scheduleReturnAfterSave(navigate);
        }

        return savedId;
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
        return null;
      } finally {
        setSaving(false);
      }
    },
    [chapterId, communityIdParam, context?.community?.id, context?.course?.community_id, context?.course?.id, courseId, form, isNew, navigate, savedForm, swrKey]
  );

  const saveDraft = useCallback(() => save('draft', { returnAfterSave: true }), [save]);
  const publish = useCallback(() => save('publish', { returnAfterSave: true }), [save]);
  const saveDraftStay = useCallback(() => save('draft', { force: true }), [save]);
  const publishStay = useCallback(() => save('publish', { force: true }), [save]);

  const ensureChapterSaved = useCallback(async () => {
    if (!form.name.trim()) {
      setFeedback({ action: 'error', message: 'name_required' });
      scrollToRequiredField('chapter-name');
      return null;
    }
    if (isNew || isDirty) {
      return save('draft', { force: isNew });
    }
    return chapterId;
  }, [chapterId, form.name, isDirty, isNew, save]);

  const addLesson = useCallback(async () => {
    const id = await ensureChapterSaved();
    if (!id) return;
    navigate(`/academy/communities/lesson/new?chapter=${id}`, { replace: isNew });
  }, [ensureChapterSaved, isNew, navigate]);

  const missingChapter = !chapterId;
  const missingCourse = isNew && !courseId;

  return {
    context,
    form,
    patchForm,
    moveLesson,
    orderedLessons,
    attachedTest,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    addLesson,
    saving,
    feedback,
    isLoading,
    error: missingChapter
      ? new Error('Chapter is required')
      : missingCourse
        ? new Error('Course is required')
        : error,
    isDirty,
    isNew,
    statusOptions: STATUS_OPTIONS,
    chapterId,
    courseId,
    coursePath,
  };
}
