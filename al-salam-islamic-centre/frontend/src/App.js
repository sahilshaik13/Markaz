import React, { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { AppProvider } from "@/context/AppContext";
import { ProgressProvider } from "@/context/ProgressContext";
import { ViewportProvider, useViewport } from "@/context/ViewportContext";
import PageTransition from "@/components/PageTransition";
import MobileBottomNav from "@/components/MobileBottomNav";

import Login from "@/screens/Login";
import OtpVerification from "@/screens/OtpVerification";
import AccessCode from "@/screens/AccessCode";
import Onboarding from "@/screens/Onboarding";
import Communities from "@/screens/Communities";
import InviteResult from "@/screens/InviteResult";
import Dashboard from "@/screens/Dashboard";
import CourseDetail from "@/screens/CourseDetail";
import LessonPlayer from "@/screens/LessonPlayer";
import TestAttempt from "@/screens/TestAttempt";
import LiveClasses from "@/screens/LiveClasses";
import Profile from "@/screens/Profile";
import { useApp } from "@/context/AppContext";
import { postAuthPath } from "@/lib/postAuthPath";

function HomeRedirect() {
  const { user, token, enrolledCommunities } = useApp();
  if (token && user?.isAuthed) {
    return (
      <Navigate
        to={postAuthPath({
          onboardingComplete: user.onboarding_complete,
          joinedCommunityIds: enrolledCommunities,
        })}
        replace
      />
    );
  }
  return <Navigate to="/login" replace />;
}

function ScrollToTopOnRouteChange() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);
  return null;
}

/* Show bottom nav only on authed routes (dashboard, courses, lessons, profile) */
function ConditionalBottomNav() {
  const { isMobile } = useViewport();
  const location = useLocation();
  const path = location.pathname;
  const authedPrefixes = ["/dashboard", "/communities", "/course", "/live-classes", "/profile"];
  const show = authedPrefixes.some((p) => path === p || path.startsWith(p + "/") || path === p);
  if (!isMobile || !show) return null;
  return <MobileBottomNav />;
}

/* Wrap an element so each route transition animates on mount. */
const T = (el) => <PageTransition>{el}</PageTransition>;

function App() {
  return (
    <AppProvider>
      <ProgressProvider>
      <ViewportProvider>
      <div className="App">
        <BrowserRouter>
          <ScrollToTopOnRouteChange />
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={T(<Login />)} />
            <Route path="/otp" element={T(<OtpVerification />)} />
            <Route path="/access-code" element={T(<AccessCode />)} />
            <Route path="/onboarding" element={T(<Onboarding />)} />
            <Route path="/communities" element={T(<Communities />)} />
            <Route path="/invite-result" element={T(<InviteResult />)} />
            <Route path="/dashboard" element={T(<Dashboard />)} />
            <Route path="/course/:id" element={T(<CourseDetail />)} />
            <Route path="/course/:id/lesson/:lessonId" element={T(<LessonPlayer />)} />
            <Route path="/course/:id/test/:testId" element={T(<TestAttempt />)} />
            <Route path="/live-classes" element={T(<LiveClasses />)} />
            <Route path="/profile" element={T(<Profile />)} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
          <ConditionalBottomNav />
        </BrowserRouter>
        <Toaster position="top-center" richColors />
      </div>
      </ViewportProvider>
      </ProgressProvider>
    </AppProvider>
  );
}

export default App;
