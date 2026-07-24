import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';
import { emptyAttachment } from '@/lib/testAttach';

const defaultSettings = {
  grading_type: 'Auto-graded',
  pass_mark: 70,
  retakes: 2,
  teacher_comments: true,
  status: 'Draft',
};

function emptySnapshot() {
  return {
    title: '',
    desc: '',
    questions: [],
    settings: { ...defaultSettings },
    attachment: emptyAttachment(),
  };
}

function testToSnapshot(test, attachment = emptyAttachment()) {
  return {
    title: test.name || '',
    desc: test.description || '',
    questions: test.questions?.length ? test.questions : [],
    settings: {
      grading_type: test.grading_type || defaultSettings.grading_type,
      pass_mark: test.pass_mark ?? defaultSettings.pass_mark,
      retakes: test.retakes ?? defaultSettings.retakes,
      teacher_comments: test.teacher_comments ?? defaultSettings.teacher_comments,
      status: test.status || defaultSettings.status,
    },
    attachment,
  };
}

export function useTestBuilder(testId) {
  const snapshotReady = useRef(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefillChapterId = searchParams.get('chapterId');
  const prefillCourseId = searchParams.get('courseId');
  const prefillLessonId = searchParams.get('lessonId');
  const swrKey = useMemo(() => ['testContext', testId], [testId]);

  const { data: context, isLoading: contextLoading, error } = useSWR(
    testId && testId !== 'new' ? swrKey : null,
    () => api.testContext(testId)
  );

  const { data: prefillChapter } = useSWR(
    testId === 'new' && prefillChapterId ? ['chapter', prefillChapterId] : null,
    () => api.chapter(prefillChapterId)
  );

  const resolvedPrefillCourseId = prefillCourseId || prefillChapter?.course_id || '';

  const { data: prefillCourse } = useSWR(
    testId === 'new' && resolvedPrefillCourseId ? ['course', resolvedPrefillCourseId] : null,
    () => api.course(resolvedPrefillCourseId)
  );

  const { data: communities = [] } = useSWR('communities', api.communities);

  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [questions, setQuestions] = useState([]);
  const [settings, setSettings] = useState(defaultSettings);
  const [attachment, setAttachment] = useState(emptyAttachment);
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const { data: courses = [], isLoading: coursesLoading } = useSWR(
    attachment.community_id ? ['courses', attachment.community_id] : null,
    () => api.courses(attachment.community_id)
  );

  const { data: chapters = [], isLoading: chaptersLoading } = useSWR(
    attachment.course_id ? ['chapters', attachment.course_id] : null,
    () => api.chapters(attachment.course_id)
  );

  const { data: lessons = [], isLoading: lessonsLoading } = useSWR(
    attachment.chapter_id ? ['lessons', attachment.chapter_id] : null,
    () => api.lessons(attachment.chapter_id)
  );

  const currentSnapshot = useMemo(
    () => ({ title, desc, questions, settings, attachment }),
    [title, desc, questions, settings, attachment]
  );

  const isDirty = useMemo(
    () => isFormDirty(currentSnapshot, savedSnapshot),
    [currentSnapshot, savedSnapshot]
  );

  const selectedCommunity = useMemo(
    () => communities.find((c) => c.id === attachment.community_id) || null,
    [communities, attachment.community_id]
  );

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === attachment.course_id) || null,
    [courses, attachment.course_id]
  );

  const selectedChapter = useMemo(
    () => chapters.find((c) => c.id === attachment.chapter_id) || null,
    [chapters, attachment.chapter_id]
  );

  const selectedLesson = useMemo(
    () => lessons.find((l) => l.id === attachment.lesson_id) || null,
    [lessons, attachment.lesson_id]
  );

  useEffect(() => {
    snapshotReady.current = false;
    setTitle('');
    setDesc('');
    setQuestions([]);
    setSettings(defaultSettings);
    setAttachment(emptyAttachment());
    setSavedSnapshot(null);
    setFeedback(null);
  }, [testId]);

  useEffect(() => {
    if (snapshotReady.current) return;

    if (testId === 'new') {
      if (prefillChapterId && !prefillChapter) return;
      if (resolvedPrefillCourseId && !prefillCourse) return;

      snapshotReady.current = true;
      const initialAttachment = {
        community_id: prefillCourse?.community_id || '',
        course_id: resolvedPrefillCourseId,
        chapter_id: prefillChapterId || '',
        lesson_id: prefillLessonId || '',
      };
      const initial = { ...emptySnapshot(), attachment: initialAttachment };
      setAttachment(initialAttachment);
      setSavedSnapshot(initial);
      return;
    }

    if (!context?.test) return;
    snapshotReady.current = true;
    const initialAttachment = context.attachment || emptyAttachment();
    const initial = testToSnapshot(context.test, initialAttachment);
    setTitle(initial.title);
    setDesc(initial.desc);
    setQuestions(initial.questions);
    setSettings(initial.settings);
    setAttachment(initialAttachment);
    setSavedSnapshot(initial);
  }, [
    context,
    testId,
    prefillChapter,
    prefillChapterId,
    prefillCourse,
    prefillLessonId,
    resolvedPrefillCourseId,
  ]);

  const patchAttachment = useCallback((patch) => {
    setAttachment((prev) => {
      const next = { ...prev, ...patch };
      if (patch.community_id !== undefined && patch.community_id !== prev.community_id) {
        next.course_id = '';
        next.chapter_id = '';
        next.lesson_id = '';
      }
      if (patch.course_id !== undefined && patch.course_id !== prev.course_id) {
        next.chapter_id = '';
        next.lesson_id = '';
      }
      if (patch.chapter_id !== undefined && patch.chapter_id !== prev.chapter_id) {
        next.lesson_id = '';
      }
      return next;
    });
  }, []);

  const patchSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const buildPayload = useCallback(
    () => ({
      name: title,
      description: desc,
      questions,
      grading_type: settings.grading_type,
      pass_mark: settings.pass_mark,
      retakes: settings.retakes,
      teacher_comments: settings.teacher_comments,
      status: settings.status,
      attachment,
    }),
    [attachment, desc, questions, settings, title]
  );

  const save = useCallback(
    async (action, options = {}) => {
      const { returnAfterSave = true, force = false } = options;
      if (!title.trim()) {
        setFeedback({ action: 'error', message: 'name_required' });
        scrollToRequiredField('test-title');
        return null;
      }
      if (!force && !isFormDirty(currentSnapshot, savedSnapshot)) return testId || null;
      setSaving(true);
      setFeedback(null);
      try {
        const payload = buildPayload();
        const result = await api.saveTest(testId, payload, action);
        const nextStatus = action === 'publish' ? 'Published' : 'Draft';
        const nextSettings = { ...settings, status: nextStatus };
        const nextSnapshot = {
          title,
          desc,
          questions,
          settings: nextSettings,
          attachment,
        };
        flushSync(() => {
          setSettings(nextSettings);
          setSavedSnapshot(nextSnapshot);
        });
        setFeedback({ action, at: Date.now() });
        await mutate('tests');
        if (testId !== 'new') {
          await mutate(swrKey);
        } else if (result?.id) {
          await mutate(['testContext', result.id]);
        }
        if (returnAfterSave) {
          scheduleReturnAfterSave(navigate);
        }
        return result?.id || testId || true;
      } catch (err) {
        setFeedback({ action: 'error', message: err.message });
        return null;
      } finally {
        setSaving(false);
      }
    },
    [
      attachment,
      buildPayload,
      currentSnapshot,
      desc,
      navigate,
      questions,
      savedSnapshot,
      settings,
      swrKey,
      testId,
      title,
    ]
  );

  const saveDraft = useCallback(() => save('draft'), [save]);
  const publish = useCallback(() => save('publish'), [save]);
  const saveDraftStay = useCallback(() => save('draft', { returnAfterSave: false, force: true }), [save]);
  const publishStay = useCallback(() => save('publish', { returnAfterSave: false, force: true }), [save]);

  const updateQ = useCallback(
    (id, patch) => setQuestions((qs) => qs.map((q) => (q.id === id ? { ...q, ...patch } : q))),
    []
  );

  const addQ = useCallback(
    () =>
      setQuestions((qs) => [
        ...qs,
        {
          id: `q${Date.now()}`,
          type: 'Multiple Choice',
          text: '',
          points: 1,
          required: true,
          options: [
            { id: 'a', text: '' },
            { id: 'b', text: '' },
          ],
        },
      ]),
    []
  );

  const delQ = useCallback((id) => setQuestions((qs) => qs.filter((q) => q.id !== id)), []);

  return {
    context,
    communities,
    courses,
    chapters,
    lessons,
    attachment,
    patchAttachment,
    selectedCommunity,
    selectedCourse,
    selectedChapter,
    selectedLesson,
    title,
    setTitle,
    desc,
    setDesc,
    questions,
    setQuestions,
    settings,
    patchSettings,
    updateQ,
    addQ,
    delQ,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    saving,
    feedback,
    isLoading:
      contextLoading ||
      coursesLoading ||
      chaptersLoading ||
      lessonsLoading ||
      (testId === 'new' &&
        Boolean(
          (prefillChapterId && !prefillChapter) ||
            (resolvedPrefillCourseId && !prefillCourse)
        )),
    error,
    isDirty,
  };
}
