# 13 — Client API and hooks excerpts

Short excerpts from CMS `api.js`, student `studentApi.js`, and hooks.
Does not duplicate full source trees.

## CMS `api.js` methods

### `communities`

```javascript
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
```

### `community`

```javascript
  community: (id) => http.get(`/communities/${id}`).then((r) => normalizeCommunity(r.data)),
  communityContext: (id) =>
    http.get(`/communities/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.community) {
        return { ...d, community: normalizeCommunity(d.community), courses: d.courses || [] };
      }
      // Flat API shape → builder shape
      const { courses = [], teachers = [], ...community } = d;
      return { community: normalizeCommunity({ ...community, 
```

### `communityContext`

```javascript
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
```

### `saveCommunity`

```javascript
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
    http.get(`/courses/${id}/context`, { params: { community_i
```

### `courses`

```javascript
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
        return { ...d, course: { ...d.c
```

### `course`

```javascript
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
      
```

### `courseContext`

```javascript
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
        comm
```

### `saveCourse`

```javascript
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
```

### `chapters`

```javascript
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
```

### `chapter`

```javascript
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
```

### `chapterContext`

```javascript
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
      return { chapter: { ...chapter, lessons, te
```

### `saveChapter`

```javascript
  saveChapter: (id, courseId, payload, action) =>
    http
      .post(`/chapters/${id}/save`, { course_id: courseId, payload, action })
      .then((r) => r.data),
  deleteChapter: (id) => http.delete(`/chapters/${id}`).then((r) => r.data),
  deleteCourse: (id) => http.delete(`/courses/${id}`).then((r) => r.data),
  deleteCommunity: (id) => http.delete(`/communities/${id}`).then((r) => r.data),
  deleteLesson: (id) => http.delete(`/lessons/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
```

### `deleteChapter`

```javascript
  deleteChapter: (id) => http.delete(`/chapters/${id}`).then((r) => r.data),
  deleteCourse: (id) => http.delete(`/courses/${id}`).then((r) => r.data),
  deleteCommunity: (id) => http.delete(`/communities/${id}`).then((r) => r.data),
  deleteLesson: (id) => http.delete(`/lessons/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data || []),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  lesson
```

### `deleteCourse`

```javascript
  deleteCourse: (id) => http.delete(`/courses/${id}`).then((r) => r.data),
  deleteCommunity: (id) => http.delete(`/communities/${id}`).then((r) => r.data),
  deleteLesson: (id) => http.delete(`/lessons/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data || []),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  lessonContext: (id, chapterId) =>
    http
      .get(`/lessons/${id}/context`, { p
```

### `deleteCommunity`

```javascript
  deleteCommunity: (id) => http.delete(`/communities/${id}`).then((r) => r.data),
  deleteLesson: (id) => http.delete(`/lessons/${id}`).then((r) => r.data),
  lessons: (chapterId) =>
    http.get('/lessons', { params: { chapter_id: chapterId } }).then((r) => r.data || []),
  lesson: (id) => http.get(`/lessons/${id}`).then((r) => r.data),
  lessonContext: (id, chapterId) =>
    http
      .get(`/lessons/${id}/context`, { params: { chapter_id: chapterId } })
      .then((r) => {
        const d = 
```

### `deleteLesson`

```javascript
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
        return { lesson: d, chapter:
```

### `lessons`

```javascript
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
     
```

### `lesson`

```javascript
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
      .post(`/lessons/${id}/save`, { chapter_id: chap
```

### `lessonContext`

```javascript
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
```

### `saveLesson`

```javascript
  saveLesson: (id, chapterId, payload, action) =>
    http
      .post(`/lessons/${id}/save`, { chapter_id: chapterId, payload, action })
      .then((r) => r.data),
  students: () => http.get('/students').then((r) => r.data || []),
  deleteStudent: (id) => http.delete(`/students/${id}`).then((r) => r.data),
  admins: () => http.get('/admins').then((r) => r.data || []),
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.
```

### `students`

```javascript
  students: () => http.get('/students').then((r) => r.data || []),
  deleteStudent: (id) => http.delete(`/students/${id}`).then((r) => r.data),
  admins: () => http.get('/admins').then((r) => r.data || []),
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r
```

### `deleteStudent`

```javascript
  deleteStudent: (id) => http.delete(`/students/${id}`).then((r) => r.data),
  admins: () => http.get('/admins').then((r) => r.data || []),
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { 
```

### `admins`

```javascript
  admins: () => http.get('/admins').then((r) => r.data || []),
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (pa
```

### `deleteAdmin`

```javascript
  deleteAdmin: (id) => http.delete(`/admins/${id}`).then((r) => r.data),
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
 
```

### `teachers`

```javascript
  teachers: () => http.get('/teachers').then((r) => r.data || []),
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.d
```

### `teacher`

```javascript
  teacher: (id) => http.get(`/teachers/${id}`).then((r) => r.data),
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/$
```

### `studentInvites`

```javascript
  studentInvites: () => http.get('/invites', { params: { type: 'student' } }).then((r) => r.data || []),
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (s
```

### `teacherInvites`

```javascript
  teacherInvites: () => http.get('/invites', { params: { type: 'teacher' } }).then((r) => r.data || []),
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatu
```

### `createInvite`

```javascript
  createInvite: (payload) => http.post('/invites', payload).then((r) => r.data),
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
```

### `expireInvite`

```javascript
  expireInvite: (id) => http.post(`/invites/${id}/expire`).then((r) => r.data),
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacher
```

### `resendAccessCode`

```javascript
  resendAccessCode: (studentId) =>
    http.post(`/students/${studentId}/resend-code`).then((r) => r.data),
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacherId}/status`, { status }).then((r) => r.data),
  assignTeacherCommunity: (teacher
```

### `issueAccessCode`

```javascript
  issueAccessCode: (studentId) =>
    http.post(`/students/${studentId}/issue-code`).then((r) => r.data),
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacherId}/status`, { status }).then((r) => r.data),
  assignTeacherCommunity: (teacherId, communityId) =>
    http
      .post(`/teachers/${teacherId}/communities`, { community_id: communityId }
```

### `updateStudentStatus`

```javascript
  updateStudentStatus: (studentId, status) =>
    http.post(`/students/${studentId}/status`, { status }).then((r) => r.data),
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacherId}/status`, { status }).then((r) => r.data),
  assignTeacherCommunity: (teacherId, communityId) =>
    http
      .post(`/teachers/${teacherId}/communities`, { community_id: communityId })
      .then((r) => r.data),
  removeTeacherCommunity: (teacherId, communityId) =>
    http.delete(`/teac
```

### `updateTeacherStatus`

```javascript
  updateTeacherStatus: (teacherId, status) =>
    http.post(`/teachers/${teacherId}/status`, { status }).then((r) => r.data),
  assignTeacherCommunity: (teacherId, communityId) =>
    http
      .post(`/teachers/${teacherId}/communities`, { community_id: communityId })
      .then((r) => r.data),
  removeTeacherCommunity: (teacherId, communityId) =>
    http.delete(`/teachers/${teacherId}/communities/${communityId}`).then((r) => r.data),
  assignTeacherCourse: (teacherId, courseId) =>
    http.p
```

### `assignTeacherCommunity`

```javascript
  assignTeacherCommunity: (teacherId, communityId) =>
    http
      .post(`/teachers/${teacherId}/communities`, { community_id: communityId })
      .then((r) => r.data),
  removeTeacherCommunity: (teacherId, communityId) =>
    http.delete(`/teachers/${teacherId}/communities/${communityId}`).then((r) => r.data),
  assignTeacherCourse: (teacherId, courseId) =>
    http.post(`/teachers/${teacherId}/courses`, { course_id: courseId }).then((r) => r.data),
  removeTeacherCourse: (teacherId, courseI
```

### `removeTeacherCommunity`

```javascript
  removeTeacherCommunity: (teacherId, communityId) =>
    http.delete(`/teachers/${teacherId}/communities/${communityId}`).then((r) => r.data),
  assignTeacherCourse: (teacherId, courseId) =>
    http.post(`/teachers/${teacherId}/courses`, { course_id: courseId }).then((r) => r.data),
  removeTeacherCourse: (teacherId, courseId) =>
    http.delete(`/teachers/${teacherId}/courses/${courseId}`).then((r) => r.data),
  updateTeacherPermissions: (teacherId, permissionFlags) =>
    http.post(`/teacher
```

### `assignTeacherCourse`

```javascript
  assignTeacherCourse: (teacherId, courseId) =>
    http.post(`/teachers/${teacherId}/courses`, { course_id: courseId }).then((r) => r.data),
  removeTeacherCourse: (teacherId, courseId) =>
    http.delete(`/teachers/${teacherId}/courses/${courseId}`).then((r) => r.data),
  updateTeacherPermissions: (teacherId, permissionFlags) =>
    http.post(`/teachers/${teacherId}/permissions`, permissionFlags).then((r) => r.data),
  translate: (texts) => http.post('/translate', { texts }).then((r) => r.data
```

### `removeTeacherCourse`

```javascript
  removeTeacherCourse: (teacherId, courseId) =>
    http.delete(`/teachers/${teacherId}/courses/${courseId}`).then((r) => r.data),
  updateTeacherPermissions: (teacherId, permissionFlags) =>
    http.post(`/teachers/${teacherId}/permissions`, permissionFlags).then((r) => r.data),
  translate: (texts) => http.post('/translate', { texts }).then((r) => r.data),
  liveClasses: () =>
    http.get('/live-classes').then((r) => (r.data || []).map(normalizeLiveClass)),
  liveClass: (id) => http.get(`/liv
```

### `updateTeacherPermissions`

```javascript
  updateTeacherPermissions: (teacherId, permissionFlags) =>
    http.post(`/teachers/${teacherId}/permissions`, permissionFlags).then((r) => r.data),
  translate: (texts) => http.post('/translate', { texts }).then((r) => r.data),
  liveClasses: () =>
    http.get('/live-classes').then((r) => (r.data || []).map(normalizeLiveClass)),
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => normalizeLiveClass(r.data)),
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payloa
```

### `translate`

```javascript
  translate: (texts) => http.post('/translate', { texts }).then((r) => r.data),
  liveClasses: () =>
    http.get('/live-classes').then((r) => (r.data || []).map(normalizeLiveClass)),
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => normalizeLiveClass(r.data)),
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payload).then((r) => normalizeLiveClass(r.data)),
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus
```

### `liveClasses`

```javascript
  liveClasses: () =>
    http.get('/live-classes').then((r) => (r.data || []).map(normalizeLiveClass)),
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => normalizeLiveClass(r.data)),
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payload).then((r) => normalizeLiveClass(r.data)),
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((
```

### `liveClass`

```javascript
  liveClass: (id) => http.get(`/live-classes/${id}`).then((r) => normalizeLiveClass(r.data)),
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payload).then((r) => normalizeLiveClass(r.data)),
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((r) => normalizeLiveClass(r.data)),
  tests: () => http.get('/tests').then((r) => (r.data || []).map(norm
```

### `saveLiveClass`

```javascript
  saveLiveClass: (id, payload) => http.put(`/live-classes/${id}`, payload).then((r) => normalizeLiveClass(r.data)),
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((r) => normalizeLiveClass(r.data)),
  tests: () => http.get('/tests').then((r) => (r.data || []).map(normalizeTest)),
  test: (id) => http.get(`/tests/${id}`).then((r) => normalizeTest(r.data)),
  te
```

### `deleteLiveClass`

```javascript
  deleteLiveClass: (id) => http.delete(`/live-classes/${id}`).then((r) => r.data),
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((r) => normalizeLiveClass(r.data)),
  tests: () => http.get('/tests').then((r) => (r.data || []).map(normalizeTest)),
  test: (id) => http.get(`/tests/${id}`).then((r) => normalizeTest(r.data)),
  testContext: (id) =>
    http.get(`/tests/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.test
```

### `updateLiveClassStatus`

```javascript
  updateLiveClassStatus: (id, status) =>
    http.post(`/live-classes/${id}/status`, { status }).then((r) => normalizeLiveClass(r.data)),
  tests: () => http.get('/tests').then((r) => (r.data || []).map(normalizeTest)),
  test: (id) => http.get(`/tests/${id}`).then((r) => normalizeTest(r.data)),
  testContext: (id) =>
    http.get(`/tests/${id}/context`).then((r) => {
      const d = r.data || {};
      if (d.test) return { ...d, test: normalizeTest(d.test) };
      return { test: normalizeTest(
```

### `tests`

```javascript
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
    cons
```

### `test`

```javascript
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
      action === 'publish' ? 'Published' : action === 'draft' ? 'Draft'
```

### `testContext`

```javascript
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
      .post(`/tests/${id}/save
```

### `saveTest`

```javascript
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
```

### `gradingPending`

```javascript
  gradingPending: () => http.get('/grading/pending').then((r) => r.data || []),
  gradingStats: () => http.get('/grading/stats').then((r) => r.data || { pending: 0, graded: 0 }),
  submission: (id) => http.get(`/grading/${id}`).then((r) => r.data),
  saveSubmissionGrade: (id, payload) =>
    http.post(`/grading/${id}/grade`, payload).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSett
```

### `gradingStats`

```javascript
  gradingStats: () => http.get('/grading/stats').then((r) => r.data || { pending: 0, graded: 0 }),
  submission: (id) => http.get(`/grading/${id}`).then((r) => r.data),
  saveSubmissionGrade: (id, payload) =>
    http.post(`/grading/${id}/grade`, payload).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media:
```

### `submission`

```javascript
  submission: (id) => http.get(`/grading/${id}`).then((r) => r.data),
  saveSubmissionGrade: (id, payload) =>
    http.post(`/grading/${id}/grade`, payload).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {})
```

### `saveSubmissionGrade`

```javascript
  saveSubmissionGrade: (id, payload) =>
    http.post(`/grading/${id}/grade`, payload).then((r) => r.data),
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
```

### `overviewStats`

```javascript
  overviewStats: () => http.get('/overview/stats').then((r) => r.data),
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
    if (meta.communityId) body.append('community_id', meta.communityId);
    if (meta.courseId) body.append(
```

### `settings`

```javascript
  settings: () => http.get('/settings').then((r) => r.data),
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
    if (meta.communityId) body.append('community_id', meta.communityId);
    if (meta.courseId) body.append('course_id', meta.courseId);
    if (meta.lessonId) body.append('lesson_
```

### `saveSettings`

```javascript
  saveSettings: (payload) => http.post('/settings', payload).then((r) => r.data),
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
    if (meta.communityId) body.append('community_id', meta.communityId);
    if (meta.courseId) body.append('course_id', meta.courseId);
    if (meta.lessonId) body.append('lesson_id', meta.lessonId);
    const { onProgress } = options;
    
```

### `media`

```javascript
  media: () => http.get('/media').then((r) => r.data || []),
  uploadMedia: (file, meta = {}, options = {}) => {
    const body = new FormData();
    body.append('file', file);
    if (meta.communityId) body.append('community_id', meta.communityId);
    if (meta.courseId) body.append('course_id', meta.courseId);
    if (meta.lessonId) body.append('lesson_id', meta.lessonId);
    const { onProgress } = options;
    onProgress?.({ phase: 'preparing', percent: 0, loaded: 0, total: file?.size || 0 }
```

### `uploadMedia`

```javascript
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
     
```

### `deleteMedia`

```javascript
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
```

### `storageConfig`

```javascript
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
```

### `bunnyConfig`

```javascript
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
```

### `bunnyVideos`

```javascript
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
```

### `bunnyVideo`

```javascript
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
        head
```

### `bunnyCreateVideo`

```javascript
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
  
```

### `bunnyUpload`

```javascript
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
```

### `bunnyDeleteVideo`

```javascript
  bunnyDeleteVideo: (id) => http.delete(`/bunny/videos/${id}`).then((r) => r.data),
  bunnyStatistics: (params = {}) =>
    http.get('/bunny/statistics', { params }).then((r) => r.data),
  bunnyPlay: (id) => http.get(`/bunny/videos/${id}/play`).then((r) => r.data),
};

const WRITE_KEY =
  /^(save|delete|create|update|upload|expire|resend|issue|assign|remove|bunnyUpload|bunnyCreate|bunnyDelete|uploadMedia|deleteMedia)/;
// Never silently swap real academy data for mock — that hides 404/500s and s
```

### `bunnyStatistics`

```javascript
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
  '
```

### `bunnyPlay`

```javascript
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
```

## Student `studentApi.js` methods

## CMS hooks

### `cms-al-salam-islamic-centre/frontend/src/hooks/use-toast.js`

```javascript
"use client";
// Inspired by react-hot-toast library
import * as React from "react"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST"
}

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString();
}

const toastTimeouts = new Map()

const addToRemoveQueue = (toastId) => {
  if (toastTimeouts.has(toastId)) {
    return
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    })
  }, TOAST_REMOVE_DELAY)

  toastTimeouts.set(toastId, timeout)
}

export const reducer = (state, action) => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useAppNavigate.js`

```javascript
import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

/** Programmatic navigation (same API as useNavigate). */
export function useAppNavigate() {
  const navigate = useNavigate();
  return useCallback((to, options) => navigate(to, options), [navigate]);
}
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useChapterBuilder.js`

```javascript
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
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useChapterEditor.js`

```javascript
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
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useCommunityBuilder.js`

```javascript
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
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useCommunityEditor.js`

```javascript
import { Navigate, useParams } from 'react-router-dom';

/** Legacy /edit URLs redirect to the unified manage (builder) page. */
export function useCommunityEditor(communityId) {
  return { redirect: communityId };
}

export function CommunityEditorRedirect() {
  const { communityId } = useParams();
  return <Navigate to={`/academy/communities/${communityId}/builder`} replace />;
}
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useCourseBuilder.js`

```javascript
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
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useCourseEditor.js`

```javascript
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';
import { api } from '@/lib/api';
import { scheduleReturnAfterSave } from '@/lib/editorSave';
import { isFormDirty } from '@/lib/isFormDirty';
import { scrollToRequiredField } from '@/lib/scrollToRequiredField';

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

export function useCourseEditor(courseId) {
  const { communityId } = useParams();
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(
    () => ['courseContext', courseId, communityId],
    [courseId, communityId]
  );

  const { data: context, isLoading, error } = useSWR(
    courseId && courseId !== 'new' ? swrKey : null,
    () => api.courseContext(courseId, communityId)
  );

  const [form, setForm] = useState({
    name: '',
    description: '',
    status: 'Draft',
    teacher_id: null,
    pass_mark: 70,
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useLessonBuilder.js`

```javascript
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
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useLessonEditor.js`

```javascript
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
  const chapterFromQuery = searchParams.get('chapter') || '';
  const navigate = useNavigate();
  const snapshotReady = useRef(false);

  const swrKey = useMemo(
    () => ['lessonContext', lessonId, chapterFromQuery],
    [lessonId, chapterFromQuery]
  );
  const { data: context, isLoading, error } = useSWR(
    lessonId && lessonId !== 'new' ? swrKey : null,
    () => api.lessonContext(lessonId, chapterFromQuery || undefined)
  );
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/usePagination.js`

```javascript
import { useMemo, useState } from 'react';

export function usePagination(items, { pageSize: initialPageSize = 10 } = {}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);

  const slice = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return items.slice(start, start + pageSize);
  }, [items, currentPage, pageSize]);

  const rangeStart = total === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const rangeEnd = Math.min(currentPage * pageSize, total);

  return {
    page: currentPage,
    setPage,
    pageSize,
    setPageSize,
    total,
    totalPages,
    items: slice,
    rangeStart,
    rangeEnd,
  };
}
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useTestBuilder.js`

```javascript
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
// …
```

### `cms-al-salam-islamic-centre/frontend/src/hooks/useUnsavedChangesGuard.js`

```javascript
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { UNSAFE_NavigationContext as NavigationContext } from 'react-router-dom';

/**
 * Blocks in-app navigations while `when` is true (works with BrowserRouter).
 * Returns a blocker object compatible with the UnsavedChangesDialog flow.
 */
export function useNavigationBlocker(when) {
  const { navigator } = useContext(NavigationContext);
  const [blocker, setBlocker] = useState({ state: 'unblocked' });
  const whenRef = useRef(when);
  const ignoreNextRef = useRef(false);

  useEffect(() => {
    whenRef.current = when;
    if (!when) {
      setBlocker({ state: 'unblocked' });
    }
  }, [when]);

  // Keep ref in sync during render so programmatic saves + navigate work after flushSync.
  whenRef.current = when;

  useEffect(() => {
    if (!navigator) return undefined;

    const push = navigator.push.bind(navigator);
    const replace = navigator.replace.bind(navigator);
    const go = navigator.go.bind(navigator);

    const retryNav = (fn) => {
      ignoreNextRef.current = true;
      setBlocker({ state: 'unblocked' });
      fn();
    };

    const maybeBlock = (retry) => {
      if (ignoreNextRef.current) {
        ignoreNextRef.current = false;
        retry();
        return;
      }
      if (!whenRef.current) {
        retry();
        return;
// …
```

## Student hooks

### `al-salam-islamic-centre/frontend/src/hooks/use-toast.js`

```javascript
"use client";
// Inspired by react-hot-toast library
import * as React from "react"

const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST"
}

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString();
}

const toastTimeouts = new Map()

const addToRemoveQueue = (toastId) => {
  if (toastTimeouts.has(toastId)) {
    return
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    })
  }, TOAST_REMOVE_DELAY)

  toastTimeouts.set(toastId, timeout)
}

export const reducer = (state, action) => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
// …
```

### `al-salam-islamic-centre/frontend/src/hooks/useCourseDetailScreen.js`

```javascript
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { useProgress } from "@/context/ProgressContext";
import { studentApi } from "@/lib/studentApi";
import { mapApiCourseDetail } from "@/lib/mapApiContent";
import { pickLocalized } from "@/lib/i18n";

export function useCourseDetailScreen(courseId) {
  const navigate = useNavigate();
  const { t, lang, l } = useApp();
  const { hydrateCourseUnlock, getLessonStatus, canAccessLesson, canAccessTest, hasStartedCourse, markCourseStarted } = useProgress();
  const [course, setCourse] = useState(null);
  const [unlockMap, setUnlockMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    Promise.all([
      studentApi.course(courseId),
      hydrateCourseUnlock(courseId).catch(() => null),
    ])
      .then(([doc, map]) => {
        if (cancelled) return;
        const mapped = mapApiCourseDetail(doc);
        setCourse(mapped);
        setUnlockMap(map || {});
        const firstId = mapped?.modules?.[0]?.id;
        setExpanded(firstId ? { [firstId]: true } : {});
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Course not found");
        setCourse(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
// …
```

### `al-salam-islamic-centre/frontend/src/hooks/useDashboardCommunityExpand.js`

```javascript
import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "mas_dashboard_expanded_community";

export function useDashboardCommunityExpand(communityIds = []) {
  const [expandedCommunityId, setExpandedCommunityId] = useState(() => {
    if (typeof window === "undefined") return null;
    return sessionStorage.getItem(STORAGE_KEY);
  });

  useEffect(() => {
    if (!communityIds.length) return;
    setExpandedCommunityId((current) => {
      if (current && communityIds.includes(current)) return current;
      const stored =
        typeof window !== "undefined" ? sessionStorage.getItem(STORAGE_KEY) : null;
      if (stored && communityIds.includes(stored)) return stored;
      return null;
    });
  }, [communityIds]);

  const toggleCommunity = useCallback((id) => {
    setExpandedCommunityId((current) => {
      const next = current === id ? null : id;
      if (typeof window !== "undefined") {
        if (next) sessionStorage.setItem(STORAGE_KEY, next);
        else sessionStorage.removeItem(STORAGE_KEY);
      }
      return next;
    });
  }, []);

  return { expandedCommunityId, toggleCommunity };
}
```

### `al-salam-islamic-centre/frontend/src/hooks/useDashboardData.js`

```javascript
import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { studentApi } from "@/lib/studentApi";
import { mapApiCommunity, pickUpcomingLiveClass } from "@/lib/mapApiContent";
import {
  filterDashboardCommunities,
  filterLiveClassesForGender,
} from "@/lib/genderGuardrails";

/**
 * Loads dashboard communities + courses + next live class from the shared Markaz API,
 * with gender segregation applied (joined communities preferred).
 */
export function useDashboardData() {
  const { enrolledCommunities, setEnrolledCommunities, token, user } = useApp();
  const [communities, setCommunities] = useState([]);
  const [liveClass, setLiveClass] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [communityPayload, liveRows] = await Promise.all([
        studentApi.communities(),
        studentApi.liveClasses().catch(() => []),
      ]);

      const rows = communityPayload?.communities || [];

      // Keep local enrolled list in sync with API membership_status
      const fromApi = rows
        .filter((c) => c.membership_status === "joined")
        .map((c) => c.id);

      const enrolledIds = Array.from(
        new Set([...(enrolledCommunities || []), ...fromApi])
      );

      setEnrolledCommunities((prev) => {
        const merged = Array.from(new Set([...(prev || []), ...fromApi]));
        if (
          merged.length === (prev || []).length &&
          merged.every((id) => (prev || []).includes(id))
// …
```

### `al-salam-islamic-centre/frontend/src/hooks/useIsMobile.js`

```javascript
import { useState, useEffect } from "react";
import { MOBILE_MEDIA_QUERY } from "@/constants/breakpoints";

const DEBOUNCE_MS = 120;

export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.matchMedia(MOBILE_MEDIA_QUERY).matches;
  });

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    let timer = null;

    const apply = () => setIsMobile(mq.matches);

    // Immediate correct value on mount (no debounce).
    apply();

    const onChange = () => {
      clearTimeout(timer);
      timer = setTimeout(apply, DEBOUNCE_MS);
    };

    mq.addEventListener("change", onChange);
    return () => {
      clearTimeout(timer);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  return isMobile;
}
```

### `al-salam-islamic-centre/frontend/src/hooks/useLessonScreen.js`

```javascript
import { useEffect, useMemo, useState } from "react";
import { pickLocalized } from "@/lib/i18n";
import { studentApi } from "@/lib/studentApi";

export function useLessonScreen(courseId, lessonId, lang) {
  const [lesson, setLesson] = useState(null);
  const [chapterName, setChapterName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!lessonId) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    studentApi
      .lesson(lessonId)
      .then(async (doc) => {
        if (cancelled) return;
        setLesson(doc);
        if (doc?.chapter_id) {
          try {
            const ch = await studentApi.chapter(doc.chapter_id);
            if (!cancelled) setChapterName(ch?.name || ch?.title || "");
          } catch {
            if (!cancelled) setChapterName("");
          }
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Lesson not found");
        setLesson(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId, courseId]);

  return useMemo(() => {
    const title = lesson
      ? pickLocalized(
// …
```

### `al-salam-islamic-centre/frontend/src/hooks/useRedirectIfAuthed.js`

```javascript
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { postAuthPath } from "@/lib/postAuthPath";

/**
 * If a session already exists, skip login and send members to the dashboard.
 */
export default function useRedirectIfAuthed() {
  const { user, token, enrolledCommunities } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token || !user?.isAuthed) return;
    navigate(
      postAuthPath({
        onboardingComplete: user.onboarding_complete,
        joinedCommunityIds: enrolledCommunities,
      }),
      { replace: true }
    );
  }, [token, user?.isAuthed, user?.onboarding_complete, enrolledCommunities, navigate]);
}
```

### `al-salam-islamic-centre/frontend/src/hooks/useTestAttemptSession.js`

```javascript
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { useProgress } from "@/context/ProgressContext";
import { studentApi } from "@/lib/studentApi";
import { mapApiTest } from "@/lib/mapApiContent";
import {
  getAssessment,
  getQuestionCorrectAnswer,
  computeAssessmentScore,
} from "@/lib/assessments";

const EMPTY_SESSION = {
  currentQuestionId: null,
  answers: {},
  revealed: {},
  submitted: false,
  score: null,
};

function trackerFor(session, question, currentQuestionId) {
  if (question.id === currentQuestionId) return "current";
  if (session.revealed[question.id]) {
    const correct = question.correct;
    const ans = session.answers[question.id];
    if (correct == null || correct === "") return "saved";
    return String(ans) === String(correct) ? "correct" : "incorrect";
  }
  if (session.answers[question.id] != null) return "saved";
  return "pending";
}

export function useTestAttemptSession(courseId, testId) {
  const navigate = useNavigate();
  const { t, l } = useApp();
  const { canAccessTest, submitTest: submitTestProgress } = useProgress();

  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(EMPTY_SESSION);

  useEffect(() => {
    if (!testId) return;
    let cancelled = false;
// …
```
