# 05 — CMS

Admin frontend: `cms-al-salam-islamic-centre/frontend` (CRA, port **3000**).

## Entry & shells

- `src/index.js` → `App.js` with auth + router.
- `AdaptiveShell` chooses `DesktopShell` vs `MobileShell`.
- Nav includes Overview, Communities, People, Live, Tests, Settings (and stream in drawer/nav as applicable).
- **People**: Students + Admins only (`PeopleTabs`).

## Route map (academy)

| Path | Page |
|------|------|
| `/login` | Admin login |
| `/academy` | Overview |
| `/academy/communities` | Communities list |
| `/academy/communities/:id` | Community detail |
| `/academy/communities/:id/builder` | Community builder |
| `/academy/communities/:id/courses` | Course list |
| `/academy/communities/:id/courses/:courseId` | Course detail |
| `/academy/communities/:id/courses/:courseId/builder` | Course builder |
| `/academy/communities/:id/courses/:courseId/chapters/:chapterId` | Chapter detail |
| `/academy/communities/:id/courses/:courseId/chapters/:chapterId/builder` | Chapter builder |
| `/academy/communities/lesson/new` | Lesson builder |
| `/academy/communities/lesson/:lessonId` | Lesson editor |
| `/academy/communities/media` | Media picker |
| `/academy/people` | Students list |
| `/academy/people/admins` | Admins list |
| `/academy/live` | Live classes |
| `/academy/live/:classId` | Live class detail |
| `/academy/tests` | Tests list |
| `/academy/tests/builder/:testId` | Test builder |
| `/academy/tests/pending` | Pending grading |
| `/academy/settings` | Settings |
| `/academy/stream` | Videos / stream library UI |

Legacy teacher/invite/detail people routes **redirect** to `/academy/people`.

## Key libraries

| Module | Role |
|--------|------|
| `lib/api.js` | Axios client; real HTTP; writes & people deletes never mock-fallback |
| `lib/editorSave.js` | Save/publish orchestration |
| `lib/testAttach.js` | Attach tests to chapters |
| `hooks/use*Builder.js` | Form state for community/course/chapter/lesson/test |
| `UploadProgressPanel` | Progress for materials + video uploads |

## Materials vs video

- **Video**: `LessonBunnyUpload` → `/api/bunny/*` → `bunny_video_id` on lesson.
- **Materials**: `LessonMaterialsUpload` → `/api/media/upload` → `materials[]` JSON on lesson.

## People management

- Students: name, email, communities, progress %, delete (confirm).
- Admins: name, email, delete; cannot delete self.
- API: `GET/DELETE /api/students`, `GET/DELETE /api/admins` (no mock fallback).
- Teacher/invite CMS routes redirect to `/academy/people`.

## Lesson editor notes

- Open links include `?chapter=` when navigating from chapter screens.
- `useLessonEditor` also resolves `chapter_id` from loaded lesson context.
- Backend save falls back to the stored lesson `chapter_id` if omitted.
- Academy content reads do **not** fall back to mockApi on HTTP errors.

## i18n

- `i18n/en.json` and `i18n/ar.json`; `LanguageToggle` + `LangContext`.

## Desktop vs mobile academy components

Each major surface has `*Desktop.jsx` and `*Mobile.jsx` under `components/desktop/academy` and `components/mobile/academy`, selected via `Adaptive`.

## Hooks detail

| Path | Role |
|------|------|
| `src/hooks/use-toast.js` | React hook: use-toast |
| ↳ notes | Used by CMS academy UI; see source `hooks/use-toast.js` for implementation details. |
| `src/hooks/useAppNavigate.js` | React hook: useappnavigate |
| ↳ notes | Used by CMS academy UI; see source `hooks/useAppNavigate.js` for implementation details. |
| `src/hooks/useChapterBuilder.js` | React hook: usechapterbuilder |
| ↳ notes | Used by CMS academy UI; see source `hooks/useChapterBuilder.js` for implementation details. |
| `src/hooks/useChapterEditor.js` | React hook: usechaptereditor |
| ↳ notes | Used by CMS academy UI; see source `hooks/useChapterEditor.js` for implementation details. |
| `src/hooks/useCommunityBuilder.js` | React hook: usecommunitybuilder |
| ↳ notes | Used by CMS academy UI; see source `hooks/useCommunityBuilder.js` for implementation details. |
| `src/hooks/useCommunityEditor.js` | React hook: usecommunityeditor |
| ↳ notes | Used by CMS academy UI; see source `hooks/useCommunityEditor.js` for implementation details. |
| `src/hooks/useCourseBuilder.js` | React hook: usecoursebuilder |
| ↳ notes | Used by CMS academy UI; see source `hooks/useCourseBuilder.js` for implementation details. |
| `src/hooks/useCourseEditor.js` | React hook: usecourseeditor |
| ↳ notes | Used by CMS academy UI; see source `hooks/useCourseEditor.js` for implementation details. |
| `src/hooks/useLessonBuilder.js` | React hook: uselessonbuilder |
| ↳ notes | Used by CMS academy UI; see source `hooks/useLessonBuilder.js` for implementation details. |
| `src/hooks/useLessonEditor.js` | React hook: uselessoneditor |
| ↳ notes | Used by CMS academy UI; see source `hooks/useLessonEditor.js` for implementation details. |
| `src/hooks/usePagination.js` | React hook: usepagination |
| ↳ notes | Used by CMS academy UI; see source `hooks/usePagination.js` for implementation details. |
| `src/hooks/useTestBuilder.js` | React hook: usetestbuilder |
| ↳ notes | Used by CMS academy UI; see source `hooks/useTestBuilder.js` for implementation details. |
| `src/hooks/useUnsavedChangesGuard.js` | React hook: useunsavedchangesguard |
| ↳ notes | Used by CMS academy UI; see source `hooks/useUnsavedChangesGuard.js` for implementation details. |

## Pages detail

| Path | Role |
|------|------|
| `src/pages/academy/AcademyScreens.jsx` | CMS page: academyscreens |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/AcademyScreens.jsx` for implementation details. |
| `src/pages/academy/GradeSubmission.jsx` | CMS page: gradesubmission |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/GradeSubmission.jsx` for implementation details. |
| `src/pages/academy/Invites.jsx` | CMS page: invites |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/Invites.jsx` for implementation details. |
| `src/pages/academy/LiveClassDetail.jsx` | CMS page: liveclassdetail |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/LiveClassDetail.jsx` for implementation details. |
| `src/pages/academy/LiveClasses.jsx` | CMS page: liveclasses |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/LiveClasses.jsx` for implementation details. |
| `src/pages/academy/PendingGrading.jsx` | CMS page: pendinggrading |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/PendingGrading.jsx` for implementation details. |
| `src/pages/academy/PeopleAdmins.jsx` | CMS admins list with delete |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/PeopleAdmins.jsx` for implementation details. |
| `src/pages/academy/PeopleStudents.jsx` | CMS students list with community/progress/delete |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/PeopleStudents.jsx` for implementation details. |
| `src/pages/academy/PeopleTeachers.jsx` | CMS page: peopleteachers |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/PeopleTeachers.jsx` for implementation details. |
| `src/pages/academy/Settings.jsx` | CMS page: settings |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/Settings.jsx` for implementation details. |
| `src/pages/academy/Stream.jsx` | CMS page: stream |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/Stream.jsx` for implementation details. |
| `src/pages/academy/StudentDetail.jsx` | CMS page: studentdetail |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/StudentDetail.jsx` for implementation details. |
| `src/pages/academy/TeacherDetail.jsx` | CMS page: teacherdetail |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/TeacherDetail.jsx` for implementation details. |
| `src/pages/academy/TestBuilder.jsx` | CMS page: testbuilder |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/TestBuilder.jsx` for implementation details. |
| `src/pages/academy/TestsList.jsx` | CMS page: testslist |
| ↳ notes | Used by CMS academy UI; see source `pages/academy/TestsList.jsx` for implementation details. |
| `src/pages/AppSelector.jsx` | CMS page: appselector |
| ↳ notes | Used by CMS academy UI; see source `pages/AppSelector.jsx` for implementation details. |
| `src/pages/Login.jsx` | CMS page: login |
| ↳ notes | Used by CMS academy UI; see source `pages/Login.jsx` for implementation details. |

## Lib modules detail

| Path | Role |
|------|------|
| `src/lib/academyLayout.js` | Source module (lib/academylayout) |
| ↳ notes | Used by CMS academy UI; see source `lib/academyLayout.js` for implementation details. |
| `src/lib/academySettings.js` | Source module (lib/academysettings) |
| ↳ notes | Used by CMS academy UI; see source `lib/academySettings.js` for implementation details. |
| `src/lib/api.js` | Source module (lib/api) |
| ↳ notes | Used by CMS academy UI; see source `lib/api.js` for implementation details. |
| `src/lib/apiBase.js` | Source module (lib/apibase) |
| ↳ notes | Used by CMS academy UI; see source `lib/apiBase.js` for implementation details. |
| `src/lib/assets.js` | Source module (lib/assets) |
| ↳ notes | Used by CMS academy UI; see source `lib/assets.js` for implementation details. |
| `src/lib/colors.js` | Source module (lib/colors) |
| ↳ notes | Used by CMS academy UI; see source `lib/colors.js` for implementation details. |
| `src/lib/community.js` | Source module (lib/community) |
| ↳ notes | Used by CMS academy UI; see source `lib/community.js` for implementation details. |
| `src/lib/content.js` | Source module (lib/content) |
| ↳ notes | Used by CMS academy UI; see source `lib/content.js` for implementation details. |
| `src/lib/contentTranslate.js` | Source module (lib/contenttranslate) |
| ↳ notes | Used by CMS academy UI; see source `lib/contentTranslate.js` for implementation details. |
| `src/lib/course.js` | Source module (lib/course) |
| ↳ notes | Used by CMS academy UI; see source `lib/course.js` for implementation details. |
| `src/lib/editorSave.js` | Source module (lib/editorsave) |
| ↳ notes | Used by CMS academy UI; see source `lib/editorSave.js` for implementation details. |
| `src/lib/editorSession.js` | Source module (lib/editorsession) |
| ↳ notes | Used by CMS academy UI; see source `lib/editorSession.js` for implementation details. |
| `src/lib/inviteUtils.js` | Source module (lib/inviteutils) |
| ↳ notes | Used by CMS academy UI; see source `lib/inviteUtils.js` for implementation details. |
| `src/lib/isFormDirty.js` | Source module (lib/isformdirty) |
| ↳ notes | Used by CMS academy UI; see source `lib/isFormDirty.js` for implementation details. |
| `src/lib/layoutTransitionKey.js` | Source module (lib/layouttransitionkey) |
| ↳ notes | Used by CMS academy UI; see source `lib/layoutTransitionKey.js` for implementation details. |
| `src/lib/liveClassSchedule.js` | Source module (lib/liveclassschedule) |
| ↳ notes | Used by CMS academy UI; see source `lib/liveClassSchedule.js` for implementation details. |
| `src/lib/media.js` | Source module (lib/media) |
| ↳ notes | Used by CMS academy UI; see source `lib/media.js` for implementation details. |
| `src/lib/mockApi.js` | In-browser mock API fallback |
| ↳ notes | Used by CMS academy UI; see source `lib/mockApi.js` for implementation details. |
| `src/lib/mockStoreSession.js` | Source module (lib/mockstoresession) |
| ↳ notes | Used by CMS academy UI; see source `lib/mockStoreSession.js` for implementation details. |
| `src/lib/navigationDirection.js` | Source module (lib/navigationdirection) |
| ↳ notes | Used by CMS academy UI; see source `lib/navigationDirection.js` for implementation details. |
| `src/lib/peopleMetrics.js` | Source module (lib/peoplemetrics) |
| ↳ notes | Used by CMS academy UI; see source `lib/peopleMetrics.js` for implementation details. |
| `src/lib/scrollToRequiredField.js` | Source module (lib/scrolltorequiredfield) |
| ↳ notes | Used by CMS academy UI; see source `lib/scrollToRequiredField.js` for implementation details. |
| `src/lib/session.js` | Source module (lib/session) |
| ↳ notes | Used by CMS academy UI; see source `lib/session.js` for implementation details. |
| `src/lib/testAttach.js` | Source module (lib/testattach) |
| ↳ notes | Used by CMS academy UI; see source `lib/testAttach.js` for implementation details. |
| `src/lib/testGrading.js` | Source module (lib/testgrading) |
| ↳ notes | Used by CMS academy UI; see source `lib/testGrading.js` for implementation details. |
| `src/lib/tests.js` | Source module (lib/tests) |
| ↳ notes | Used by CMS academy UI; see source `lib/tests.js` for implementation details. |
| `src/lib/utils.js` | Source module (lib/utils) |
| ↳ notes | Used by CMS academy UI; see source `lib/utils.js` for implementation details. |
| `src/lib/viewTransition.js` | Source module (lib/viewtransition) |
| ↳ notes | Used by CMS academy UI; see source `lib/viewTransition.js` for implementation details. |

## Contexts detail

| Path | Role |
|------|------|
| `src/contexts/AuthContext.jsx` | Authentication context (token, user, login/logout) |
| ↳ notes | Used by CMS academy UI; see source `contexts/AuthContext.jsx` for implementation details. |
| `src/contexts/LangContext.jsx` | Source module (contexts/langcontext) |
| ↳ notes | Used by CMS academy UI; see source `contexts/LangContext.jsx` for implementation details. |
| `src/contexts/ViewportContext.jsx` | Desktop/mobile breakpoint context |
| ↳ notes | Used by CMS academy UI; see source `contexts/ViewportContext.jsx` for implementation details. |
