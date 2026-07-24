import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';
import { localizedName } from '@/lib/content';

const STATUS_OPTIONS = ['Published', 'Draft', 'Scheduled'];
const COLOR_OPTIONS = ['green', 'pink', 'blue', 'orange'];

function courseToForm(course) {
  return {
    name: course.name || '',
    description: course.description || '',
    status: course.status || 'Draft',
    teacher_id: course.teacher_id ?? null,
    pass_mark: course.pass_mark ?? 70,
    color: course.color || 'green',
    chapter_order: (course.chapters || []).map((ch) => ch.id),
  };
}

function isPublishedStatus(status) {
  return String(status || '') === 'Published';
}

function chapterPublishPayload(ch) {
  return {
    name: ch.name || '',
    name_ar: ch.name_ar,
    description: ch.description || '',
    description_ar: ch.description_ar,
    color: ch.color || 'green',
    order: ch.order ?? 1,
    status: 'Published',
    test_attached: Boolean(ch.test_attached || ch.test_id),
    test_id: ch.test_id || null,
  };
}

function lessonPublishPayload(lesson) {
  return {
    name: lesson.name || lesson.title || '',
    name_ar: lesson.name_ar,
    description: lesson.description || '',
    content: lesson.content || '',
    type: lesson.type || 'Video',
    youtube: '',
    bunny_video_id: lesson.bunny_video_id || '',
    test_id: lesson.test_id || null,
    order: lesson.order ?? 1,
    status: 'Published',
    duration_minutes: lesson.duration_minutes ?? lesson.duration ?? 10,
  };
}

export function useCourseBuilder(courseIdProp) {
  const { communityId, courseId: courseIdParam } = useParams();
  const courseId = courseIdProp ?? courseIdParam;
  const navigate = useNavigate();
  const snapshotReady = useRef(false);
  const isNew = courseId === 'new';
  const swrKey = useMemo(
    () => ['courseContext', courseId, communityId],
    [courseId, communityId]
  );

  const { data: context, isLoading, error } = useSWR(
    courseId && (isNew ? communityId : true) ? swrKey : null,
    () => api.courseContext(courseId, communityId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'Draft',
    teacher_id: null,
    pass_mark: 70,
    color: 'green',
    chapter_order: [],
  });
  const [savedForm, setSavedForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);
  const [publishDialogOpen, setPublishDialogOpen] = useState(false);

  const isDirty = useMemo(() => isFormDirty(form, savedForm), [form, savedForm]);

  const chaptersById = useMemo(() => {
    const map = new Map();
    (context?.chapters || []).forEach((ch) => map.set(ch.id, ch));
    return map;
  }, [context?.chapters]);

  const orderedChapters = useMemo(
    () => form.chapter_order.map((id) => chaptersById.get(id)).filter(Boolean),
    [form.chapter_order, chaptersById]
  );

  const publishItems = useMemo(() => {
    const items = [];
    const courseLabel = form.name?.trim() || context?.course?.name || 'Course';
    items.push({
      key: `course:${isNew ? 'new' : courseId}`,
      type: 'course',
      label: courseLabel,
      status: form.status || context?.course?.status || 'Draft',
      entityId: isNew ? 'new' : courseId,
      chapterId: null,
    });

    orderedChapters.forEach((ch, idx) => {
      if (!ch?.id) return;
      items.push({
        key: `chapter:${ch.id}`,
        type: 'chapter',
        label: localizedName(ch) || ch.name || `Chapter ${idx + 1}`,
        status: ch.status || 'Draft',
        meta: `Ch ${idx + 1}`,
        entityId: ch.id,
        chapterId: ch.id,
      });
      const lessons = Array.isArray(ch.lessons) ? ch.lessons : [];
      lessons.forEach((lesson, lessonIdx) => {
        if (!lesson?.id) return;
        items.push({
          key: `lesson:${lesson.id}`,
          type: 'lesson',
          label: localizedName(lesson) || lesson.name || `Lesson ${lessonIdx + 1}`,
          status: lesson.status || 'Draft',
          meta: `Ch ${idx + 1}`,
          entityId: lesson.id,
          chapterId: ch.id,
        });
      });
    });

    return items;
  }, [
    context?.course?.name,
    context?.course?.status,
    courseId,
    form.name,
    form.status,
    isNew,
    orderedChapters,
  ]);

  const hasUnpublishedContent = useMemo(
    () => publishItems.some((item) => !isPublishedStatus(item.status)),
    [publishItems]
  );

  const communityPath = useMemo(
    () =>
      communityId
        ? `/academy/communities/${communityId}`
        : context?.community?.id
          ? `/academy/communities/${context.community.id}`
          : null,
    [communityId, context?.community?.id]
  );

  useEffect(() => {
    snapshotReady.current = false;
    setForm({
      name: '',
      description: '',
      status: 'Draft',
      teacher_id: null,
      pass_mark: 70,
      color: 'green',
      chapter_order: [],
    });
    setSavedForm(null);
    setFeedback(null);
    setPublishDialogOpen(false);
  }, [courseId, communityId]);

  useEffect(() => {
    if (!context?.course || snapshotReady.current) return;
    snapshotReady.current = true;
    const initial = courseToForm(context.course);
    setForm(initial);
    setSavedForm(initial);
  }, [context]);

  useEffect(() => {
    if (!context?.chapters?.length || !savedForm || isNew) return;
    setForm((prev) => {
      const known = new Set(prev.chapter_order);
      const added = context.chapters.map((ch) => ch.id).filter((id) => !known.has(id));
      if (!added.length) return prev;
      return { ...prev, chapter_order: [...prev.chapter_order, ...added] };
    });
  }, [context?.chapters, isNew, savedForm]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const moveChapter = useCallback((chapterId, direction) => {
    setForm((prev) => {
      const order = [...prev.chapter_order];
      const idx = order.indexOf(chapterId);
      if (idx < 0) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= order.length) return prev;
      [order[idx], order[swapIdx]] = [order[swapIdx], order[idx]];
      return { ...prev, chapter_order: order };
    });
  }, []);

  const save = useCallback(
    async (action, options = {}) => {
      const { force = false, returnAfterSave = false } = options;
      if (!form.name.trim()) {
        setFeedback({ action: 'error', message: 'name_required' });
        scrollToRequiredField('course-name');
        return null;
      }
      if (!courseId) return null;
      if (!force && !isNew && !isFormDirty(form, savedForm)) return courseId;
      if (isNew && !communityId) return null;

      setSaving(true);
      setFeedback(null);
      try {
        const result = await api.saveCourse(courseId, communityId, form, action);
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
        if (!isNew) {
          await mutate(['course', courseId]);
        }
        if (communityId) {
          await mutate(['courses', communityId]);
          await mutate(['community-info', communityId]);
        }

        const savedId = isNew && result?.id ? result.id : courseId;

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
    [communityId, courseId, form, isNew, navigate, savedForm, swrKey]
  );

  const saveDraft = useCallback(() => save('draft', { returnAfterSave: true }), [save]);
  const saveDraftStay = useCallback(() => save('draft', { force: true }), [save]);
  const publishStay = useCallback(() => save('publish', { force: true }), [save]);

  const requestPublish = useCallback(() => {
    if (!form.name.trim()) {
      setFeedback({ action: 'error', message: 'name_required' });
      scrollToRequiredField('course-name');
      return;
    }
    setPublishDialogOpen(true);
  }, [form.name]);

  const confirmPublish = useCallback(
    async ({ mode, selectedKeys }) => {
      if (!form.name.trim()) {
        setFeedback({ action: 'error', message: 'name_required' });
        scrollToRequiredField('course-name');
        return;
      }
      if (isNew && !communityId) return;

      const keySet = new Set(selectedKeys || []);
      const courseKey = `course:${isNew ? 'new' : courseId}`;
      const shouldPublishCourse = mode === 'all' || keySet.has(courseKey);

      setSaving(true);
      setFeedback(null);
      try {
        let savedCourseId = courseId;

        if (shouldPublishCourse || isNew || isDirty) {
          const action = shouldPublishCourse ? 'publish' : 'draft';
          const result = await api.saveCourse(courseId, communityId, form, action);
          savedCourseId = isNew && result?.id ? result.id : courseId;
          const nextForm = {
            ...form,
            status: shouldPublishCourse ? 'Published' : form.status || 'Draft',
          };
          setForm(nextForm);
          setSavedForm(nextForm);
        }

        const chapterMap = new Map(orderedChapters.map((ch) => [ch.id, ch]));
        for (const item of publishItems) {
          if (item.type === 'course') continue;
          if (mode === 'selective' && !keySet.has(item.key)) continue;

          if (item.type === 'chapter') {
            const ch = chapterMap.get(item.entityId);
            if (!ch) continue;
            await api.saveChapter(ch.id, savedCourseId, chapterPublishPayload(ch), 'publish');
          } else if (item.type === 'lesson') {
            const ch = chapterMap.get(item.chapterId);
            const lesson = (ch?.lessons || []).find((l) => l.id === item.entityId);
            if (!lesson || !item.chapterId) continue;
            await api.saveLesson(lesson.id, item.chapterId, lessonPublishPayload(lesson), 'publish');
          }
        }

        setFeedback({ action: 'publish', at: Date.now() });
        setPublishDialogOpen(false);

        await mutate(['courseContext', savedCourseId, communityId]);
        if (savedCourseId && savedCourseId !== 'new') {
          await mutate(['course', savedCourseId]);
        }
        if (communityId) {
          await mutate(['courses', communityId]);
          await mutate(['community-info', communityId]);
        }

        scheduleReturnAfterSave(navigate);
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
      } finally {
        setSaving(false);
      }
    },
    [
      communityId,
      courseId,
      form,
      isDirty,
      isNew,
      navigate,
      orderedChapters,
      publishItems,
    ]
  );

  const publish = requestPublish;

  const ensureCourseSaved = useCallback(async () => {
    if (!form.name.trim()) {
      setFeedback({ action: 'error', message: 'name_required' });
      scrollToRequiredField('course-name');
      return null;
    }
    if (isNew || isDirty) {
      return save('draft', { force: isNew });
    }
    return courseId;
  }, [courseId, form.name, isDirty, isNew, save]);

  const addChapter = useCallback(async () => {
    const id = await ensureCourseSaved();
    if (!id || !communityId) return;
    navigate(
      `/academy/communities/${communityId}/courses/${id}/chapters/new/builder`,
      { replace: isNew }
    );
  }, [communityId, ensureCourseSaved, isNew, navigate]);

  const removeChapter = useCallback(
    async (chapterIdToRemove) => {
      if (!chapterIdToRemove || chapterIdToRemove === 'new') return false;
      try {
        await api.deleteChapter(chapterIdToRemove);
        setForm((prev) => ({
          ...prev,
          chapter_order: prev.chapter_order.filter((id) => id !== chapterIdToRemove),
        }));
        setSavedForm((prev) =>
          prev
            ? {
                ...prev,
                chapter_order: prev.chapter_order.filter((id) => id !== chapterIdToRemove),
              }
            : prev
        );
        await mutate(swrKey);
        await mutate(['course', courseId]);
        return true;
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
        return false;
      }
    },
    [courseId, swrKey]
  );

  const missingCourse = !courseId;
  const missingCommunity = isNew && !communityId;

  return {
    context,
    form,
    patchForm,
    moveChapter,
    orderedChapters,
    saveDraft,
    saveDraftStay,
    publishStay,
    publish,
    requestPublish,
    confirmPublish,
    publishDialogOpen,
    setPublishDialogOpen,
    publishItems,
    hasUnpublishedContent,
    addChapter,
    removeChapter,
    saving,
    feedback,
    isLoading,
    error: missingCourse
      ? new Error('Course is required')
      : missingCommunity
        ? new Error('Community is required')
        : error,
    isDirty,
    isNew,
    statusOptions: STATUS_OPTIONS,
    colorOptions: COLOR_OPTIONS,
    courseId,
    communityId,
    communityPath,
  };
}
