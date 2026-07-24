import { lazy } from 'react';

/** Shared async chunk for academy adaptive page wrappers. */
const academyScreens = () => import('@/pages/academy/AcademyScreens');

export const OverviewPage = lazy(() => academyScreens().then((m) => ({ default: m.OverviewPage })));
export const CommunitiesPage = lazy(() => academyScreens().then((m) => ({ default: m.CommunitiesPage })));
export const CommunityDetailPage = lazy(() => academyScreens().then((m) => ({ default: m.CommunityDetailPage })));
export const CommunityBuilderPage = lazy(() => academyScreens().then((m) => ({ default: m.CommunityBuilderPage })));
export const CommunityEditorPage = lazy(() => academyScreens().then((m) => ({ default: m.CommunityEditorPage })));
export const CourseListPage = lazy(() => academyScreens().then((m) => ({ default: m.CourseListPage })));
export const CourseDetailPage = lazy(() => academyScreens().then((m) => ({ default: m.CourseDetailPage })));
export const CourseBuilderPage = lazy(() => academyScreens().then((m) => ({ default: m.CourseBuilderPage })));
export const CourseEditorPage = lazy(() => academyScreens().then((m) => ({ default: m.CourseEditorPage })));
export const ChapterDetailPage = lazy(() => academyScreens().then((m) => ({ default: m.ChapterDetailPage })));
export const ChapterBuilderPage = lazy(() => academyScreens().then((m) => ({ default: m.ChapterBuilderPage })));
export const ChapterEditorPage = lazy(() => academyScreens().then((m) => ({ default: m.ChapterEditorPage })));
export const LessonEditorPage = lazy(() => academyScreens().then((m) => ({ default: m.LessonEditorPage })));
export const LessonBuilderPage = lazy(() => academyScreens().then((m) => ({ default: m.LessonBuilderPage })));
export const MediaPickerRoutePage = lazy(() => academyScreens().then((m) => ({ default: m.MediaPickerRoutePage })));

export const PeopleStudentsPage = lazy(() => import('@/pages/academy/PeopleStudents'));
export const PeopleTeachersPage = lazy(() => import('@/pages/academy/PeopleTeachers'));
export const StudentDetailPage = lazy(() => import('@/pages/academy/StudentDetail'));
export const TeacherDetailPage = lazy(() => import('@/pages/academy/TeacherDetail'));
export const StudentInvitesPage = lazy(() =>
  import('@/pages/academy/Invites').then((m) => ({ default: m.StudentInvitesPage }))
);
export const TeacherInvitesPage = lazy(() =>
  import('@/pages/academy/Invites').then((m) => ({ default: m.TeacherInvitesPage }))
);
export const LiveClassesPage = lazy(() => import('@/pages/academy/LiveClasses'));
export const LiveClassDetailPage = lazy(() => import('@/pages/academy/LiveClassDetail'));
export const TestsListPage = lazy(() => import('@/pages/academy/TestsList'));
export const TestBuilderPage = lazy(() => import('@/pages/academy/TestBuilder'));
export const PendingGradingPage = lazy(() => import('@/pages/academy/PendingGrading'));
export const GradeSubmissionPage = lazy(() => import('@/pages/academy/GradeSubmission'));
export const SettingsPage = lazy(() => import('@/pages/academy/Settings'));
export const StreamPage = lazy(() => import('@/pages/academy/Stream'));
