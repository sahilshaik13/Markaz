import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Suspense } from 'react';
import { Toaster } from 'sonner';
import '@/App.css';
import '@/i18n';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { AdaptiveShell } from '@/components/shared/AdaptiveShell';
import { SettingsBootstrap } from '@/components/shared/SettingsBootstrap';
import { LoadingScreen } from '@/components/shared/LoadingScreen';
import LoginPage from '@/pages/Login';
import AppSelector from '@/pages/AppSelector';

import {
  OverviewPage,
  CommunitiesPage,
  CommunityDetailPage,
  CommunityBuilderPage,
  CommunityEditorPage,
  CourseListPage,
  CourseDetailPage,
  CourseBuilderPage,
  CourseEditorPage,
  ChapterDetailPage,
  ChapterBuilderPage,
  ChapterEditorPage,
  LessonEditorPage,
  LessonBuilderPage,
  MediaPickerRoutePage,
  PeopleStudentsPage,
  PeopleAdminsPage,
  LiveClassesPage,
  LiveClassDetailPage,
  TestsListPage,
  TestBuilderPage,
  PendingGradingPage,
  GradeSubmissionPage,
  SettingsPage,
  StreamPage,
} from '@/routes/academyLazy';

function LegacyContentRedirect() {
  const location = useLocation();
  const next = location.pathname.replace('/academy/content', '/academy/communities');
  return <Navigate to={`${next}${location.search}${location.hash}`} replace />;
}

function AppRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<LoadingScreen variant="full" />}>
      <Routes location={location}>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/app-selector"
            element={
              <ProtectedRoute>
                <AppSelector />
              </ProtectedRoute>
            }
          />
          <Route
            path="/academy"
            element={
              <ProtectedRoute>
                <AdaptiveShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<OverviewPage />} />
            <Route path="communities" element={<CommunitiesPage />} />
            <Route path="communities/media" element={<MediaPickerRoutePage />} />
            <Route path="communities/lesson/new" element={<LessonBuilderPage />} />
            <Route path="communities/lesson/:lessonId" element={<LessonEditorPage />} />
            <Route path="communities/:communityId/edit" element={<CommunityEditorPage />} />
            <Route path="communities/:communityId/builder" element={<CommunityBuilderPage />} />
            <Route path="communities/:communityId" element={<CommunityDetailPage />} />
            <Route path="communities/:communityId/courses" element={<CourseListPage />} />
            <Route
              path="communities/:communityId/courses/:courseId/edit"
              element={<CourseEditorPage />}
            />
            <Route
              path="communities/:communityId/courses/:courseId/builder"
              element={<CourseBuilderPage />}
            />
            <Route path="communities/:communityId/courses/:courseId" element={<CourseDetailPage />} />
            <Route
              path="communities/:communityId/courses/:courseId/chapters/:chapterId/edit"
              element={<ChapterEditorPage />}
            />
            <Route
              path="communities/:communityId/courses/:courseId/chapters/:chapterId/builder"
              element={<ChapterBuilderPage />}
            />
            <Route
              path="communities/:communityId/courses/:courseId/chapters/:chapterId"
              element={<ChapterDetailPage />}
            />
            <Route path="content/*" element={<LegacyContentRedirect />} />
            <Route path="people" element={<PeopleStudentsPage />} />
            <Route path="people/admins" element={<PeopleAdminsPage />} />
            <Route path="people/teachers" element={<Navigate to="/academy/people" replace />} />
            <Route path="people/students/:studentId" element={<Navigate to="/academy/people" replace />} />
            <Route path="people/teachers/:teacherId" element={<Navigate to="/academy/people" replace />} />
            <Route path="people/student-invites" element={<Navigate to="/academy/people" replace />} />
            <Route path="people/teacher-invites" element={<Navigate to="/academy/people" replace />} />
            <Route path="live" element={<LiveClassesPage />} />
            <Route path="live/:classId" element={<LiveClassDetailPage />} />
            <Route path="stream" element={<StreamPage />} />
            <Route path="tests" element={<TestsListPage />} />
            <Route path="tests/pending" element={<PendingGradingPage />} />
            <Route path="tests/pending/:submissionId" element={<GradeSubmissionPage />} />
            <Route path="tests/builder/:testId" element={<TestBuilderPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <SettingsBootstrap />
      <AppRoutes />
      <Toaster position="top-center" richColors />
    </BrowserRouter>
  );
}
