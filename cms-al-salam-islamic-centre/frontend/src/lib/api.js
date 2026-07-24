import axios from 'axios';
import { mockApi } from '@/lib/mockApi';
import { resolveApiBase } from '@/lib/apiBase';
import { emitCmsSessionExpired, isCmsAuthPublicPath } from '@/lib/session';

const USE_MOCK = process.env.REACT_APP_USE_MOCK === 'true';

export const API = resolveApiBase();

export const http = axios.create({
  baseURL: API,
  timeout: 20000,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('mas_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err?.response?.status;
    const url = String(err?.config?.url || '');
    if (status === 401 && !url.includes('/auth/')) {
      const onLogin =
        typeof window !== 'undefined' && isCmsAuthPublicPath(window.location.pathname);
      if (!onLogin) emitCmsSessionExpired();
    }
    const detail = err?.response?.data?.detail;
    if (typeof detail === 'string') {
      err.message = status === 401 ? 'Your session has ended. Please sign in again.' : detail;
    } else if (Array.isArray(detail)) {
      err.message = detail.map((d) => d.msg || JSON.stringify(d)).join(', ');
    } else if (status === 401) {
      err.message = 'Your session has ended. Please sign in again.';
    }
    return Promise.reject(err);
  }
);

function withFallback(httpFn, mockFn, label) {
  return async (...args) => {
    try {
      return await httpFn(...args);
    } catch (err) {
      // Never mock over an expired session — let ProtectedRoute send user to login.
      if (err?.response?.status === 401) throw err;
      console.warn(`[api] ${label} failed, using mock data:`, err?.message || err);
      if (typeof mockFn === 'function') return mockFn(...args);
      throw err;
    }
  };
}

function titleStatus(status) {
  if (!status) return 'Scheduled';
  const s = String(status).toLowerCase();
  if (s === 'live') return 'Live';
  if (s === 'completed' || s === 'complete') return 'Completed';
  return 'Scheduled';
}

function formatLivePart(iso, part) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  if (part === 'date') {
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

/** Map Markaz API live class → CMS UI shape (date/start/end/meeting_link/teacher). */
export function normalizeLiveClass(lc) {
  if (!lc) return lc;
  const starts = lc.starts_at || lc.startsAt;
  const ends = lc.ends_at || lc.endsAt;
  return {
    ...lc,
    date: lc.date || formatLivePart(starts, 'date') || 'Today',
    start: lc.start || formatLivePart(starts, 'time') || '7:00 PM',
    end: lc.end || formatLivePart(ends, 'time') || '8:00 PM',
    tz: lc.tz || 'GST',
    status: titleStatus(lc.status),
    meeting_link: lc.meeting_link || lc.meeting_url || lc.meetingUrl || '',
    teacher: lc.teacher || (lc.teacher_name ? { name: lc.teacher_name, id: lc.teacher_id } : null),
    starts_at: starts,
    ends_at: ends,
  };
}

function normalizeCommunity(doc) {
  if (!doc) return doc;
  return {
    ...doc,
    teachers: doc.teachers || [],
    courses: doc.courses || [],
  };
}

function normalizeTest(doc) {
  if (!doc) return doc;
  return {
    ...doc,
    questions: doc.questions || [],
    grading_type:
      doc.grading_type ||
      (doc.grading_mode === 'auto' || !doc.grading_mode ? 'Auto-graded' : 'Manual'),
    questions_count: doc.questions_count ?? (doc.questions || []).length,
    color: doc.color || 'green',
    created: doc.created || doc.created_at || '',
    attach_target: doc.attach_target || doc.chapter_id || doc.course_id || '',
  };
}

const httpApi = {
  communities: () =>
    http.get('/communities').then((r) => {
      const d = r.data;
      return Array.isArray(d) ? d : d.communities || [];
    }),
  community: (id) => http.get(`/communities/${id}`).then((r) => normalizeCommunity(r.data)),
  communityContext: (id) =>
    http.get(`/communities/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.community) {
        return { ...d, community: normalizeCommunity(d.community), courses: d.courses || [] };
      }
      // Flat API shape → builder shape
      const { courses = [], teachers = [], ...community } = d;
      return { community: normalizeCommunity({ ...community, courses, teachers }), courses, teachers };
    }),
  saveCommunity: (id, payload, action) =>
    http.post(`/communities/${id}/save`, { payload, action }).then((r) => r.data),
  courses: (communityId) =>
    http.get('/courses', { params: { community_id: communityId } }).then((r) => r.data || []),
  course: (id) =>
    http.get(`/courses/${id}`).then((r) => {
      const d = r.data || {};
      return { ...d, chapters: d.chapters || [] };
    }),
  courseContext: (id, communityId) =>
    http.get(`/courses/${id}/context`, { params: { community_id: communityId } }).then((r) => {
      const d = r.data || {};
      if (d.course) {
        return { ...d, course: { ...d.course, chapters: d.course.chapters || d.chapters || [] }, chapters: d.chapters || d.course.chapters || [] };
      }
      const { chapters = [], community, teachers = [], ...course } = d;
      return {
        course: { ...course, chapters },
        chapters,
        community: community || null,
        teachers,
      };
    }),
  saveCourse: (id, communityId, payload, action) =>
    http
      .post(`/courses/${id}/save`, { community_id: communityId, payload, action })
      .then((r) => r.data),
  chapters: (courseId) =>
    http.get('/chapters', { params: { course_id: courseId } }).then((r) => r.data || []),
  chapter: (id) =>
    http.get(`/chapters/${id}`).then((r) => {
      const d = r.data || {};
      return { ...d, lessons: d.lessons || [], test: d.test || null };
    }),
  chapterContext: (id, courseId) =>
    http.get(`/chapters/${id}/context`, { params: { course_id: courseId } }).then((r) => {
      const d = r.data || {};
      if (d.chapter) {
        return {
          ...d,
          chapter: { ...d.chapter, lessons: d.chapter.lessons || d.lessons || [] },
          lessons: d.lessons || d.chapter.lessons || [],
        };
      }
      const { lessons = [], test = null, course, community, ...chapter } = d;
      return { chapter: { ...chapter, lessons, test }, lessons, test, course, community };
    }),
  saveChapter: (id, courseId, payload, action) =>
    http
      .post(`/chapters/${id}/save`, { course_id: courseId, payload, action })
      .then((r) => r.data),
  deleteChapter: (id) => http.delete(`/chapters/${id}`).then((r) => r.data),
  deleteCourse: (id) => http.delete(`/courses/${id}`).then((r) => r.data),
  deleteCommunity: (id) => http.delete(`/communities/${id}`).then((r) => r.data),
  deleteLesson: (id) => http.delete(`/lessons/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data || []),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  lessonContext: (id, chapterId) =>
    http
      .get(`/lessons/${id}/context`, { params: { chapter_id: chapterId } })
      .then((r) => {
        const d = r.data || {};
        if (d.lesson) return d;
        return { lesson: d, chapter: d.chapter || null, course: d.course || null, test: d.test || null };
      }),
  saveLesson: (id, chapterId, payload, action) =>
    http
      .post(`/lessons/${id}/save`, { chapter_id: chapterId, payload, action })
      .then((r) => r.data),
  students: () => http.get('/students').then((r) => r.data || []),
  deleteStudent: (id) => http.delete(`/students/${id}`).then((r) => r.data),
  admins: () => http.get('/admins').then((r) => r.data || []),
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacherId}/status`, { status }).then((r) => r.data),
  assignTeacherCommunity: (teacherId, communityId) =>
    http
      .post(`/teachers/${teacherId}/communities`, { community_id: communityId })
      .then((r) => r.data),
  removeTeacherCommunity: (teacherId, communityId) =>
    http.delete(`/teachers/${teacherId}/communities/${communityId}`).then((r) => r.data),
  assignTeacherCourse: (teacherId, courseId) =>
    http.post(`/teachers/${teacherId}/courses`, { course_id: courseId }).then((r) => r.data),
  removeTeacherCourse: (teacherId, courseId) =>
    http.delete(`/teachers/${teacherId}/courses/${courseId}`).then((r) => r.data),
  updateTeacherPermissions: (teacherId, permissionFlags) =>
    http.post(`/teachers/${teacherId}/permissions`, permissionFlags).then((r) => r.data),
  translate: (texts) => http.post('/translate', { texts }).then((r) => r.data),
  liveClasses: () =>
    http.get('/live-classes').then((r) => (r.data || []).map(normalizeLiveClass)),
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => normalizeLiveClass(r.data)),
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payload).then((r) => normalizeLiveClass(r.data)),
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((r) => normalizeLiveClass(r.data)),
  tests: () => http.get('/tests').then((r) => (r.data || []).map(normalizeTest)),
  test: (id) => http.get(`/tests/${id}`).then((r) => normalizeTest(r.data)),
  testContext: (id) =>
    http.get(`/tests/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.test) return { ...d, test: normalizeTest(d.test) };
      return { test: normalizeTest(d), attachment: d.attachment || null };
    }),
  saveTest: (id, payload, action) => {
    const att = payload?.attachment || {};
    const status =
      action === 'publish' ? 'Published' : action === 'draft' ? 'Draft' : payload?.status || 'Draft';
    return http
      .post(`/tests/${id}/save`, {
        action,
        payload: {
          ...payload,
          status,
          chapter_id: att.chapter_id || payload?.chapter_id || null,
          course_id: att.course_id || payload?.course_id || null,
          lesson_id: att.lesson_id || payload?.lesson_id || null,
        },
        questions: payload?.questions || [],
      })
      .then((r) => {
        const d = r.data || {};
        return { id: d.id, test: normalizeTest(d) };
      });
  },
  gradingPending: () => http.get('/grading/pending').then((r) => r.data || []),
  gradingStats: () => http.get('/grading/stats').then((r) => r.data || { pending: 0, graded: 0 }),
  submission: (id) => http.get(`/grading/${id}`).then((r) => r.data),
  saveSubmissionGrade: (id, payload) =>
    http.post(`/grading/${id}/grade`, payload).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
    if (meta.communityId) body.append('community_id', meta.communityId);
    if (meta.courseId) body.append('course_id', meta.courseId);
    if (meta.lessonId) body.append('lesson_id', meta.lessonId);
    const { onProgress } = options;
    onProgress?.({ phase: 'preparing', percent: 0, loaded: 0, total: file?.size || 0 });
    return http
      .post('/media/upload', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000,
        onUploadProgress: (evt) => {
          const total = evt.total || file?.size || 0;
          const loaded = evt.loaded || 0;
          const percent = total > 0 ? Math.min(99, Math.round((loaded / total) * 100)) : 0;
          if (total > 0 && loaded >= total) {
            onProgress?.({ phase: 'finalizing', percent: 99, loaded, total });
          } else {
            onProgress?.({ phase: 'uploading', percent, loaded, total });
          }
        },
      })
      .then((r) => {
        onProgress?.({
          phase: 'done',
          percent: 100,
          loaded: file?.size || 0,
          total: file?.size || 0,
        });
        return r.data;
      });
  },
  deleteMedia: (path) =>
    http.delete('/media', { params: { path } }).then((r) => r.data),
  storageConfig: () => http.get('/storage/config').then((r) => r.data),

  bunnyConfig: () => http.get('/bunny/config').then((r) => r.data),
  bunnyVideos: (params = {}) =>
    http
      .get('/bunny/videos', {
        params: {
          page: params.page || 1,
          itemsPerPage: params.itemsPerPage || 24,
          search: params.search || '',
          orderBy: params.orderBy || 'date',
        },
      })
      .then((r) => r.data),
  bunnyVideo: (id) => http.get(`/bunny/videos/${id}`).then((r) => r.data),
  bunnyCreateVideo: (title) => http.post('/bunny/videos', { title }).then((r) => r.data),
  bunnyUpload: (title, file, options = {}) => {
    const body = new FormData();
    body.append('title', title);
    body.append('file', file);
    const { onProgress } = options;
    onProgress?.({ phase: 'preparing', percent: 0, loaded: 0, total: file?.size || 0 });
    return http
      .post('/bunny/upload', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300000,
        onUploadProgress: (evt) => {
          const total = evt.total || file?.size || 0;
          const loaded = evt.loaded || 0;
          const percent = total > 0 ? Math.min(92, Math.round((loaded / total) * 100)) : 0;
          // After bytes reach the API, server still pushes to the video host
          if (total > 0 && loaded >= total) {
            onProgress?.({ phase: 'finalizing', percent: 95, loaded, total });
          } else {
            onProgress?.({ phase: 'uploading', percent, loaded, total });
          }
        },
      })
      .then((r) => {
        onProgress?.({
          phase: 'done',
          percent: 100,
          loaded: file?.size || 0,
          total: file?.size || 0,
        });
        return r.data;
      });
  },
  bunnyDeleteVideo: (id) => http.delete(`/bunny/videos/${id}`).then((r) => r.data),
  bunnyStatistics: (params = {}) =>
    http.get('/bunny/statistics', { params }).then((r) => r.data),
  bunnyPlay: (id) => http.get(`/bunny/videos/${id}/play`).then((r) => r.data),
};

const WRITE_KEY =
  /^(save|delete|create|update|upload|expire|resend|issue|assign|remove|bunnyUpload|bunnyCreate|bunnyDelete|uploadMedia|deleteMedia)/;
// Never silently swap real academy data for mock — that hides 404/500s and shows wrong content.
const NO_MOCK_FALLBACK = new Set([
  'students',
  'admins',
  'teachers',
  'communities',
  'community',
  'communityContext',
  'courses',
  'course',
  'courseContext',
  'chapters',
  'chapter',
  'chapterContext',
  'lessons',
  'lesson',
  'lessonContext',
  'tests',
  'test',
  'testContext',
  'liveClasses',
  'liveClass',
  'overviewStats',
  'settings',
  'media',
  'bunnyConfig',
  'bunnyVideos',
  'bunnyVideo',
  'bunnyPlay',
  'bunnyStatistics',
  'storageConfig',
  'gradingPending',
  'gradingStats',
  'submission',
]);

const resilientHttpApi = Object.fromEntries(
  Object.entries(httpApi).map(([key, fn]) => [
    key,
    WRITE_KEY.test(key) || NO_MOCK_FALLBACK.has(key) ? fn : withFallback(fn, mockApi[key], key),
  ])
);

export const api = USE_MOCK ? mockApi : { ...mockApi, ...resilientHttpApi };
export const isMockApi = USE_MOCK;
