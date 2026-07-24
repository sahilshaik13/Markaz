# 06 — Student App

Learner frontend: `al-salam-islamic-centre/frontend` (CRA, port **3001**).

## Auth gate & post-login routing

1. `/login` → `studentApi.demoLogin`.
2. `postAuthPath(user)`:
   - If onboarding incomplete → `/onboarding`.
   - Else if has community membership → `/dashboard`.
   - Else → `/communities` (browse/join).
3. `HomeRedirect` on `/` applies the same rules.

## Route map

| Path | Screen |
|------|--------|
| `/login` | Login |
| `/onboarding` | Onboarding (gender/convert/language) |
| `/communities` | Browse & join communities |
| `/dashboard` | Enrolled communities & courses |
| `/course/:id` | Course outline |
| `/course/:id/lesson/:lessonId` | Lesson player |
| `/course/:id/test/:testId` | Test attempt |
| `/live-classes` | Live schedule |
| `/profile` | Profile |
| `/otp`, `/access-code`, `/invite-result` | Legacy/compat flows |

## Contexts

| Context | Role |
|---------|------|
| `AppContext` | Auth user, token, enrollments |
| `ProgressContext` | Lesson/test progress |
| `ViewportContext` | Breakpoints |

## Gender guardrails

`lib/genderGuardrails.js` filters communities and live classes by profile gender and community/live audience (Men Only / Women Only / Mixed).

## Content mapping

`lib/mapApiContent.js` normalizes API course/chapter/lesson/test fields (including `bunny_video_id`, materials, question shapes) for screens.

## Lesson experience

- Video via `BunnyPlayer` when `bunny_video_id` present.
- Materials listed as downloads from Storage URLs/paths in `materials`.
- Complete lesson → `POST /progress/lessons/complete` → unlock next.

## API client

`lib/studentApi.js` — see method table in file inventory volume; token key `mas_student_token`.

## Screens detail

| Path | Role |
|------|------|
| `src/screens/AccessCode/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/AccessCode/Desktop.jsx`. |
| `src/screens/AccessCode/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/AccessCode/index.jsx`. |
| `src/screens/AccessCode/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/AccessCode/Mobile.jsx`. |
| `src/screens/Communities/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/Communities/Desktop.jsx`. |
| `src/screens/Communities/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/Communities/index.jsx`. |
| `src/screens/Communities/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/Communities/Mobile.jsx`. |
| `src/screens/CourseDetail/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/CourseDetail/Desktop.jsx`. |
| `src/screens/CourseDetail/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/CourseDetail/index.jsx`. |
| `src/screens/CourseDetail/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/CourseDetail/Mobile.jsx`. |
| `src/screens/Dashboard/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/Dashboard/Desktop.jsx`. |
| `src/screens/Dashboard/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/Dashboard/index.jsx`. |
| `src/screens/Dashboard/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/Dashboard/Mobile.jsx`. |
| `src/screens/InviteResult/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/InviteResult/Desktop.jsx`. |
| `src/screens/InviteResult/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/InviteResult/index.jsx`. |
| `src/screens/InviteResult/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/InviteResult/Mobile.jsx`. |
| `src/screens/LessonPlayer/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/LessonPlayer/Desktop.jsx`. |
| `src/screens/LessonPlayer/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/LessonPlayer/index.jsx`. |
| `src/screens/LessonPlayer/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/LessonPlayer/Mobile.jsx`. |
| `src/screens/LessonPlayer.jsx` | Student screen: lessonplayer |
| ↳ notes | Student UI module; implementation in `src/screens/LessonPlayer.jsx`. |
| `src/screens/LiveClasses/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses/Desktop.jsx`. |
| `src/screens/LiveClasses/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses/index.jsx`. |
| `src/screens/LiveClasses/LiveClassesMonthCalendar.jsx` | Student screen: liveclassesmonthcalendar |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses/LiveClassesMonthCalendar.jsx`. |
| `src/screens/LiveClasses/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses/Mobile.jsx`. |
| `src/screens/LiveClasses/useLiveClassFilter.js` | Student screen: useliveclassfilter |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses/useLiveClassFilter.js`. |
| `src/screens/LiveClasses.jsx` | Student screen: liveclasses |
| ↳ notes | Student UI module; implementation in `src/screens/LiveClasses.jsx`. |
| `src/screens/Login/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/Login/Desktop.jsx`. |
| `src/screens/Login/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/Login/index.jsx`. |
| `src/screens/Login/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/Login/Mobile.jsx`. |
| `src/screens/Onboarding/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/Onboarding/Desktop.jsx`. |
| `src/screens/Onboarding/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/Onboarding/index.jsx`. |
| `src/screens/Onboarding/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/Onboarding/Mobile.jsx`. |
| `src/screens/OtpVerification/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/OtpVerification/Desktop.jsx`. |
| `src/screens/OtpVerification/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/OtpVerification/index.jsx`. |
| `src/screens/OtpVerification/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/OtpVerification/Mobile.jsx`. |
| `src/screens/Profile/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/Profile/Desktop.jsx`. |
| `src/screens/Profile/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/Profile/index.jsx`. |
| `src/screens/Profile/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/Profile/Mobile.jsx`. |
| `src/screens/Profile.jsx` | Student screen: profile |
| ↳ notes | Student UI module; implementation in `src/screens/Profile.jsx`. |
| `src/screens/TestAttempt/Desktop.jsx` | Student screen: desktop |
| ↳ notes | Student UI module; implementation in `src/screens/TestAttempt/Desktop.jsx`. |
| `src/screens/TestAttempt/index.jsx` | Student screen: index |
| ↳ notes | Student UI module; implementation in `src/screens/TestAttempt/index.jsx`. |
| `src/screens/TestAttempt/Mobile.jsx` | Student screen: mobile |
| ↳ notes | Student UI module; implementation in `src/screens/TestAttempt/Mobile.jsx`. |

## Hooks detail

| Path | Role |
|------|------|
| `src/hooks/use-toast.js` | React hook: use-toast |
| ↳ notes | Student UI module; implementation in `src/hooks/use-toast.js`. |
| `src/hooks/useCourseDetailScreen.js` | React hook: usecoursedetailscreen |
| ↳ notes | Student UI module; implementation in `src/hooks/useCourseDetailScreen.js`. |
| `src/hooks/useDashboardCommunityExpand.js` | React hook: usedashboardcommunityexpand |
| ↳ notes | Student UI module; implementation in `src/hooks/useDashboardCommunityExpand.js`. |
| `src/hooks/useDashboardData.js` | React hook: usedashboarddata |
| ↳ notes | Student UI module; implementation in `src/hooks/useDashboardData.js`. |
| `src/hooks/useIsMobile.js` | React hook: useismobile |
| ↳ notes | Student UI module; implementation in `src/hooks/useIsMobile.js`. |
| `src/hooks/useLessonScreen.js` | React hook: uselessonscreen |
| ↳ notes | Student UI module; implementation in `src/hooks/useLessonScreen.js`. |
| `src/hooks/useRedirectIfAuthed.js` | React hook: useredirectifauthed |
| ↳ notes | Student UI module; implementation in `src/hooks/useRedirectIfAuthed.js`. |
| `src/hooks/useTestAttemptSession.js` | React hook: usetestattemptsession |
| ↳ notes | Student UI module; implementation in `src/hooks/useTestAttemptSession.js`. |

## Lib modules detail

| Path | Role |
|------|------|
| `src/lib/apiBase.js` | Source module (lib/apibase) |
| ↳ notes | Student UI module; implementation in `src/lib/apiBase.js`. |
| `src/lib/artwork.js` | Source module (lib/artwork) |
| ↳ notes | Student UI module; implementation in `src/lib/artwork.js`. |
| `src/lib/assessments.js` | Source module (lib/assessments) |
| ↳ notes | Student UI module; implementation in `src/lib/assessments.js`. |
| `src/lib/courseProgress.js` | Source module (lib/courseprogress) |
| ↳ notes | Student UI module; implementation in `src/lib/courseProgress.js`. |
| `src/lib/genderGuardrails.js` | Gender segregation rules for communities/live |
| ↳ notes | Student UI module; implementation in `src/lib/genderGuardrails.js`. |
| `src/lib/i18n.js` | Internationalization strings or setup |
| ↳ notes | Student UI module; implementation in `src/lib/i18n.js`. |
| `src/lib/liveClassI18n.js` | Internationalization strings or setup |
| ↳ notes | Student UI module; implementation in `src/lib/liveClassI18n.js`. |
| `src/lib/mapApiContent.js` | Maps API payloads to UI content shapes |
| ↳ notes | Student UI module; implementation in `src/lib/mapApiContent.js`. |
| `src/lib/postAuthPath.js` | Chooses post-login route from onboarding/membership |
| ↳ notes | Student UI module; implementation in `src/lib/postAuthPath.js`. |
| `src/lib/session.js` | Source module (lib/session) |
| ↳ notes | Student UI module; implementation in `src/lib/session.js`. |
| `src/lib/sessionProgress.js` | Source module (lib/sessionprogress) |
| ↳ notes | Student UI module; implementation in `src/lib/sessionProgress.js`. |
| `src/lib/studentApi.js` | Student app HTTP API client |
| ↳ notes | Student UI module; implementation in `src/lib/studentApi.js`. |
| `src/lib/translations.js` | Source module (lib/translations) |
| ↳ notes | Student UI module; implementation in `src/lib/translations.js`. |
| `src/lib/utils.js` | Source module (lib/utils) |
| ↳ notes | Student UI module; implementation in `src/lib/utils.js`. |

## Contexts detail

| Path | Role |
|------|------|
| `src/context/AppContext.jsx` | Student app global auth and enrollment state |
| ↳ notes | Student UI module; implementation in `src/context/AppContext.jsx`. |
| `src/context/ProgressContext.jsx` | Lesson/test progress state |
| ↳ notes | Student UI module; implementation in `src/context/ProgressContext.jsx`. |
| `src/context/ViewportContext.jsx` | Desktop/mobile breakpoint context |
| ↳ notes | Student UI module; implementation in `src/context/ViewportContext.jsx`. |

## Components detail

| Path | Role |
|------|------|
| `src/components/AuthHeader/Desktop.jsx` | Source module (authheader/desktop) |
| ↳ notes | Student UI module; implementation in `src/components/AuthHeader/Desktop.jsx`. |
| `src/components/AuthHeader/index.jsx` | Source module (authheader/index) |
| ↳ notes | Student UI module; implementation in `src/components/AuthHeader/index.jsx`. |
| `src/components/AuthHeader/Mobile.jsx` | Source module (authheader/mobile) |
| ↳ notes | Student UI module; implementation in `src/components/AuthHeader/Mobile.jsx`. |
| `src/components/BunnyPlayer.jsx` | Hosted video player embed (Bunny under the hood) |
| ↳ notes | Student UI module; implementation in `src/components/BunnyPlayer.jsx`. |
| `src/components/CoursePathTracker.jsx` | Source module (components/coursepathtracker) |
| ↳ notes | Student UI module; implementation in `src/components/CoursePathTracker.jsx`. |
| `src/components/DashboardCommunitiesGrid.jsx` | Source module (components/dashboardcommunitiesgrid) |
| ↳ notes | Student UI module; implementation in `src/components/DashboardCommunitiesGrid.jsx`. |
| `src/components/DashboardCommunityCard.jsx` | Source module (components/dashboardcommunitycard) |
| ↳ notes | Student UI module; implementation in `src/components/DashboardCommunityCard.jsx`. |
| `src/components/DashboardHeader/Desktop.jsx` | Source module (dashboardheader/desktop) |
| ↳ notes | Student UI module; implementation in `src/components/DashboardHeader/Desktop.jsx`. |
| `src/components/DashboardHeader/index.jsx` | Source module (dashboardheader/index) |
| ↳ notes | Student UI module; implementation in `src/components/DashboardHeader/index.jsx`. |
| `src/components/DashboardHeader/Mobile.jsx` | Source module (dashboardheader/mobile) |
| ↳ notes | Student UI module; implementation in `src/components/DashboardHeader/Mobile.jsx`. |
| `src/components/Decor.jsx` | Source module (components/decor) |
| ↳ notes | Student UI module; implementation in `src/components/Decor.jsx`. |
| `src/components/LanguageSwitcher.jsx` | Source module (components/languageswitcher) |
| ↳ notes | Student UI module; implementation in `src/components/LanguageSwitcher.jsx`. |
| `src/components/layout/Responsive.jsx` | Source module (layout/responsive) |
| ↳ notes | Student UI module; implementation in `src/components/layout/Responsive.jsx`. |
| `src/components/Logo.jsx` | Source module (components/logo) |
| ↳ notes | Student UI module; implementation in `src/components/Logo.jsx`. |
| `src/components/MobileBottomNav.jsx` | Source module (components/mobilebottomnav) |
| ↳ notes | Student UI module; implementation in `src/components/MobileBottomNav.jsx`. |
| `src/components/PageTransition.jsx` | Source module (components/pagetransition) |
| ↳ notes | Student UI module; implementation in `src/components/PageTransition.jsx`. |
| `src/components/RequireAuth.jsx` | Source module (components/requireauth) |
| ↳ notes | Student UI module; implementation in `src/components/RequireAuth.jsx`. |
| `src/components/TestAssessmentQuestion.jsx` | Source module (components/testassessmentquestion) |
| ↳ notes | Student UI module; implementation in `src/components/TestAssessmentQuestion.jsx`. |
| `src/components/TestProgressTracker.jsx` | Source module (components/testprogresstracker) |
| ↳ notes | Student UI module; implementation in `src/components/TestProgressTracker.jsx`. |
| `src/components/ui/accordion.jsx` | UI primitive (accordion) |
| ↳ notes | Student UI module; implementation in `src/components/ui/accordion.jsx`. |
| `src/components/ui/alert-dialog.jsx` | UI primitive (alert-dialog) |
| ↳ notes | Student UI module; implementation in `src/components/ui/alert-dialog.jsx`. |
| `src/components/ui/alert.jsx` | UI primitive (alert) |
| ↳ notes | Student UI module; implementation in `src/components/ui/alert.jsx`. |
| `src/components/ui/aspect-ratio.jsx` | UI primitive (aspect-ratio) |
| ↳ notes | Student UI module; implementation in `src/components/ui/aspect-ratio.jsx`. |
| `src/components/ui/avatar.jsx` | UI primitive (avatar) |
| ↳ notes | Student UI module; implementation in `src/components/ui/avatar.jsx`. |
| `src/components/ui/badge.jsx` | UI primitive (badge) |
| ↳ notes | Student UI module; implementation in `src/components/ui/badge.jsx`. |
| `src/components/ui/breadcrumb.jsx` | UI primitive (breadcrumb) |
| ↳ notes | Student UI module; implementation in `src/components/ui/breadcrumb.jsx`. |
| `src/components/ui/button.jsx` | UI primitive (button) |
| ↳ notes | Student UI module; implementation in `src/components/ui/button.jsx`. |
| `src/components/ui/calendar.jsx` | UI primitive (calendar) |
| ↳ notes | Student UI module; implementation in `src/components/ui/calendar.jsx`. |
| `src/components/ui/card.jsx` | UI primitive (card) |
| ↳ notes | Student UI module; implementation in `src/components/ui/card.jsx`. |
| `src/components/ui/carousel.jsx` | UI primitive (carousel) |
| ↳ notes | Student UI module; implementation in `src/components/ui/carousel.jsx`. |
| `src/components/ui/checkbox.jsx` | UI primitive (checkbox) |
| ↳ notes | Student UI module; implementation in `src/components/ui/checkbox.jsx`. |
| `src/components/ui/collapsible.jsx` | UI primitive (collapsible) |
| ↳ notes | Student UI module; implementation in `src/components/ui/collapsible.jsx`. |
| `src/components/ui/command.jsx` | UI primitive (command) |
| ↳ notes | Student UI module; implementation in `src/components/ui/command.jsx`. |
| `src/components/ui/context-menu.jsx` | UI primitive (context-menu) |
| ↳ notes | Student UI module; implementation in `src/components/ui/context-menu.jsx`. |
| `src/components/ui/dialog.jsx` | UI primitive (dialog) |
| ↳ notes | Student UI module; implementation in `src/components/ui/dialog.jsx`. |
| `src/components/ui/drawer.jsx` | UI primitive (drawer) |
| ↳ notes | Student UI module; implementation in `src/components/ui/drawer.jsx`. |
| `src/components/ui/dropdown-menu.jsx` | UI primitive (dropdown-menu) |
| ↳ notes | Student UI module; implementation in `src/components/ui/dropdown-menu.jsx`. |
| `src/components/ui/form.jsx` | UI primitive (form) |
| ↳ notes | Student UI module; implementation in `src/components/ui/form.jsx`. |
| `src/components/ui/hover-card.jsx` | UI primitive (hover-card) |
| ↳ notes | Student UI module; implementation in `src/components/ui/hover-card.jsx`. |
| `src/components/ui/input-otp.jsx` | UI primitive (input-otp) |
| ↳ notes | Student UI module; implementation in `src/components/ui/input-otp.jsx`. |
| `src/components/ui/input.jsx` | UI primitive (input) |
| ↳ notes | Student UI module; implementation in `src/components/ui/input.jsx`. |
| `src/components/ui/label.jsx` | UI primitive (label) |
| ↳ notes | Student UI module; implementation in `src/components/ui/label.jsx`. |
| `src/components/ui/menubar.jsx` | UI primitive (menubar) |
| ↳ notes | Student UI module; implementation in `src/components/ui/menubar.jsx`. |
| `src/components/ui/navigation-menu.jsx` | UI primitive (navigation-menu) |
| ↳ notes | Student UI module; implementation in `src/components/ui/navigation-menu.jsx`. |
| `src/components/ui/pagination.jsx` | UI primitive (pagination) |
| ↳ notes | Student UI module; implementation in `src/components/ui/pagination.jsx`. |
| `src/components/ui/popover.jsx` | UI primitive (popover) |
| ↳ notes | Student UI module; implementation in `src/components/ui/popover.jsx`. |
| `src/components/ui/progress.jsx` | UI primitive (progress) |
| ↳ notes | Student UI module; implementation in `src/components/ui/progress.jsx`. |
| `src/components/ui/radio-group.jsx` | UI primitive (radio-group) |
| ↳ notes | Student UI module; implementation in `src/components/ui/radio-group.jsx`. |
| `src/components/ui/resizable.jsx` | UI primitive (resizable) |
| ↳ notes | Student UI module; implementation in `src/components/ui/resizable.jsx`. |
| `src/components/ui/scroll-area.jsx` | UI primitive (scroll-area) |
| ↳ notes | Student UI module; implementation in `src/components/ui/scroll-area.jsx`. |
| `src/components/ui/select.jsx` | UI primitive (select) |
| ↳ notes | Student UI module; implementation in `src/components/ui/select.jsx`. |
| `src/components/ui/separator.jsx` | UI primitive (separator) |
| ↳ notes | Student UI module; implementation in `src/components/ui/separator.jsx`. |
| `src/components/ui/sheet.jsx` | UI primitive (sheet) |
| ↳ notes | Student UI module; implementation in `src/components/ui/sheet.jsx`. |
| `src/components/ui/skeleton.jsx` | UI primitive (skeleton) |
| ↳ notes | Student UI module; implementation in `src/components/ui/skeleton.jsx`. |
| `src/components/ui/slider.jsx` | UI primitive (slider) |
| ↳ notes | Student UI module; implementation in `src/components/ui/slider.jsx`. |
| `src/components/ui/sonner.jsx` | UI primitive (sonner) |
| ↳ notes | Student UI module; implementation in `src/components/ui/sonner.jsx`. |
| `src/components/ui/switch.jsx` | UI primitive (switch) |
| ↳ notes | Student UI module; implementation in `src/components/ui/switch.jsx`. |
| `src/components/ui/table.jsx` | UI primitive (table) |
| ↳ notes | Student UI module; implementation in `src/components/ui/table.jsx`. |
| `src/components/ui/tabs.jsx` | UI primitive (tabs) |
| ↳ notes | Student UI module; implementation in `src/components/ui/tabs.jsx`. |
| `src/components/ui/textarea.jsx` | UI primitive (textarea) |
| ↳ notes | Student UI module; implementation in `src/components/ui/textarea.jsx`. |
| `src/components/ui/toast.jsx` | UI primitive (toast) |
| ↳ notes | Student UI module; implementation in `src/components/ui/toast.jsx`. |
| `src/components/ui/toaster.jsx` | UI primitive (toaster) |
| ↳ notes | Student UI module; implementation in `src/components/ui/toaster.jsx`. |
| `src/components/ui/toggle-group.jsx` | UI primitive (toggle-group) |
| ↳ notes | Student UI module; implementation in `src/components/ui/toggle-group.jsx`. |
| `src/components/ui/toggle.jsx` | UI primitive (toggle) |
| ↳ notes | Student UI module; implementation in `src/components/ui/toggle.jsx`. |
| `src/components/ui/tooltip.jsx` | UI primitive (tooltip) |
| ↳ notes | Student UI module; implementation in `src/components/ui/tooltip.jsx`. |
| `src/components/UserAvatar.jsx` | Source module (components/useravatar) |
| ↳ notes | Student UI module; implementation in `src/components/UserAvatar.jsx`. |
