import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { THEME_OPTIONS } from '@/lib/colors';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { toast } from 'sonner';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';

const LANGUAGE_OPTIONS = ['English', 'Hindi / Urdu', 'Arabic'];
const GENDER_OPTIONS = ['Mixed', 'Women Only', 'Men Only'];

function communityToForm(community) {
  return {
    name: community.name || '',
    description: community.description || '',
    language: community.language || 'English',
    gender: community.gender || 'Mixed',
    color: community.color || 'green',
    icon: community.icon || 'mosque',
    logo: community.logo || '',
    approval_required: !!community.approval_required,
    invite_link: community.invite_link || '',
    course_order: (community.courses || []).map((c) => c.id),
  };
}

export function useCommunityBuilder(communityIdProp) {
  const { communityId: communityIdParam } = useParams();
  const communityId = communityIdProp ?? communityIdParam;
  const navigate = useNavigate();
  const snapshotReady = useRef(false);
  const isNew = communityId === 'new';
  const swrKey = useMemo(() => ['communityContext', communityId], [communityId]);

  const { data: context, isLoading, error } = useSWR(
    communityId ? swrKey : null,
    () => api.communityContext(communityId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
    language: 'English',
    gender: 'Mixed',
    color: 'green',
    icon: 'mosque',
    logo: '',
    approval_required: false,
    invite_link: '',
    course_order: [],
  });
  const [savedForm, setSavedForm] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const isDirty = useMemo(() => isFormDirty(form, savedForm), [form, savedForm]);

  const coursesById = useMemo(() => {
    const map = new Map();
    (context?.courses || []).forEach((c) => map.set(c.id, c));
    return map;
  }, [context?.courses]);

  const orderedCourses = useMemo(
    () => form.course_order.map((id) => coursesById.get(id)).filter(Boolean),
    [form.course_order, coursesById]
  );

  useEffect(() => {
    snapshotReady.current = false;
    setForm({
      name: '',
      description: '',
      language: 'English',
      gender: 'Mixed',
      color: 'green',
      logo: '',
      approval_required: false,
      invite_link: '',
      course_order: [],
    });
    setSavedForm(null);
    setFeedback(null);
  }, [communityId]);

  useEffect(() => {
    if (!context?.community || snapshotReady.current) return;
    snapshotReady.current = true;
    const initial = communityToForm(context.community);
    setForm(initial);
    setSavedForm(initial);
  }, [context]);

  useEffect(() => {
    if (!context?.courses?.length || !savedForm || isNew) return;
    setForm((prev) => {
      const known = new Set(prev.course_order);
      const added = context.courses.map((c) => c.id).filter((id) => !known.has(id));
      if (!added.length) return prev;
      return { ...prev, course_order: [...prev.course_order, ...added] };
    });
  }, [context?.courses, isNew, savedForm]);

  const patchForm = useCallback((patch) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const moveCourse = useCallback((courseId, direction) => {
    setForm((prev) => {
      const order = [...prev.course_order];
      const idx = order.indexOf(courseId);
      if (idx < 0) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= order.length) return prev;
      [order[idx], order[swapIdx]] = [order[swapIdx], order[idx]];
      return { ...prev, course_order: order };
    });
  }, []);

  const save = useCallback(
    async (action, options = {}) => {
      const { force = false, returnAfterSave = false } = options;
      if (!form.name.trim()) {
        setFeedback({ action: 'error', message: 'name_required' });
        scrollToRequiredField('community-name');
        toast.error('Please enter a community name.');
        return null;
      }
      if (!communityId) return null;
      if (!force && !isNew && !isFormDirty(form, savedForm)) return communityId;

      setSaving(true);
      setFeedback(null);
      try {
        const result = await api.saveCommunity(communityId, form, action);
        flushSync(() => {
          setForm(form);
          setSavedForm(form);
        });
        setFeedback({ action, at: Date.now() });
        await mutate(swrKey);
        if (!isNew) {
          await mutate(['community', communityId]);
          await mutate(['community-info', communityId]);
        }
        await mutate('communities');

        const savedId = isNew && result?.id ? result.id : communityId;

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
    [communityId, form, isNew, navigate, savedForm, swrKey]
  );

  const saveDraft = useCallback(() => save('draft', { returnAfterSave: true }), [save]);
  const publish = useCallback(() => save('publish', { returnAfterSave: true }), [save]);
  const saveDraftStay = useCallback(() => save('draft', { force: true }), [save]);
  const publishStay = useCallback(() => save('publish', { force: true }), [save]);

  const ensureCommunitySaved = useCallback(async () => {
    if (!form.name.trim()) {
      setFeedback({ action: 'error', message: 'name_required' });
      scrollToRequiredField('community-name');
      toast.error('Enter a community name before adding courses.');
      return null;
    }
    if (isNew || isDirty) {
      return save('draft', { force: isNew });
    }
    return communityId;
  }, [communityId, form.name, isDirty, isNew, save]);

  const addCourse = useCallback(async () => {
    const id = await ensureCommunitySaved();
    if (!id) return;
    navigate(`/academy/communities/${id}/courses/new/builder`, { replace: isNew });
  }, [ensureCommunitySaved, isNew, navigate]);

  return {
    context,
    form,
    patchForm,
    moveCourse,
    orderedCourses,
    saveDraft,
    publish,
    saveDraftStay,
    publishStay,
    addCourse,
    saving,
    feedback,
    isLoading,
    error: !communityId ? new Error('Community is required') : error,
    isDirty,
    isNew,
    languageOptions: LANGUAGE_OPTIONS,
    genderOptions: GENDER_OPTIONS,
    colorOptions: THEME_OPTIONS,
    communityId,
  };
}
