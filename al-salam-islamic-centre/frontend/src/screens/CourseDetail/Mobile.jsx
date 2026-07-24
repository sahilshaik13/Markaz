import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  PlayCircle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  FileText,
  ArrowRight,
  Lock,
} from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import CoursePathTracker, { CourseModuleProgressBadge } from "@/components/CoursePathTracker";
import { CourseDetailSkeleton } from "@/components/LoadingSkeletons";
import { useApp } from "@/context/AppContext";
import { useCourseDetailScreen } from "@/hooks/useCourseDetailScreen";

export default function CourseDetailMobile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, l, isRTL } = useApp();
  const {
    course,
    loading,
    error,
    courseModules,
    progress,
    trackerItems,
    expanded,
    setExpanded,
    goLesson,
    goTest,
    handleContinue,
    continueLabel,
    canAccessLesson,
    canAccessTest,
  } = useCourseDetailScreen(id);

  if (loading) {
    return (
      <div className="page-surface bg-white" data-testid="course-detail-screen">
        <DashboardHeader />
        <main className="m-page w-full">
          <CourseDetailSkeleton />
        </main>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="page-surface bg-white" data-testid="course-detail-screen">
        <DashboardHeader />
        <main className="m-page w-full">
          <p className="text-sm text-red-600 mb-3">{error || "Course not found"}</p>
          <button type="button" className="btn-pill green w-full" onClick={() => navigate("/dashboard")}>
            {t("backDashboard")}
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="page-surface bg-white" data-testid="course-detail-screen">
      <DashboardHeader />

      <main className="m-page w-full">
        <div className="flex items-center gap-3 text-xs mb-4 breadcrumb-scroll">
          <a
            href="/dashboard"
            data-testid="back-to-dashboard-link"
            onClick={(e) => {
              e.preventDefault();
              navigate("/dashboard");
            }}
            className="inline-flex items-center gap-1.5 text-brand-dark/65 font-medium whitespace-nowrap shrink-0"
          >
            {isRTL ? <ArrowLeft size={14} className="rotate-180" /> : <ArrowLeft size={14} />}
            {t("backDashboard")}
          </a>
        </div>

        <section className="m-card bg-white mb-4 shadow-sm border border-brand-gray-2 relative overflow-hidden" data-testid="course-hero">
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-brand-green/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-brand-green/40 rounded-xl flex items-center justify-center shrink-0">
                <BookOpen size={32} strokeWidth={1.4} className="text-brand-dark" />
              </div>
              <div>
                <span className="inline-block px-2 py-0.5 bg-brand-green/40 text-brand-dark text-[10px] font-bold rounded-full mb-1 uppercase tracking-wide">
                  {course.category || "COURSE"}
                </span>
                <h2 className="page-title">{l(course, "title")}</h2>
                <p className="text-sm text-brand-dark/65 font-medium">{l(course, "subtitle")}</p>
              </div>
            </div>
            <p className="text-brand-dark/85 text-sm leading-relaxed">
              {t("courseIntro")}
            </p>
            <div className="inline-flex items-center gap-2 bg-white/90 p-1.5 pe-3 rounded-full border border-white shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces"
                alt="Teacher"
                className="w-9 h-9 rounded-full object-cover"
              />
              <div>
                <h4 className="font-bold text-xs text-brand-dark">Course teacher</h4>
                <p className="text-[10px] text-brand-dark/60">{t("quranTeacher")}</p>
              </div>
            </div>
            <CoursePathTracker
              compact
              progress={progress}
              trackerItems={trackerItems}
              onJumpLesson={goLesson}
              onJumpTest={goTest}
            />
            <button
              data-testid="start-continue-course-btn"
              onClick={handleContinue}
              className="btn-pill green w-full py-2.5 text-sm"
            >
              <PlayCircle size={16} strokeWidth={1.7} />
              {continueLabel}
            </button>
          </div>
        </section>

        <h3 className="section-title mb-3">{t("learningPath")}</h3>
        <div className="flex flex-col gap-3">
          {courseModules.map((mod) => {
            const isOpen = expanded[mod.id];
            return (
              <div
                key={mod.id}
                data-testid={`module-${mod.id}`}
                className={`bg-white rounded-[1.25em] border overflow-hidden shadow-sm ${
                  mod.moduleStatus === "locked"
                    ? "border-brand-gray-2/80 opacity-75"
                    : "border-brand-gray-2"
                }`}
              >
                <button
                  onClick={() => setExpanded((e) => ({ ...e, [mod.id]: !e[mod.id] }))}
                  className="w-full p-4 flex module-header-mobile hover:bg-brand-surface-soft/60 transition-colors duration-500"
                >
                  <div className="flex items-start gap-3 text-start flex-1 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                        mod.completed === mod.total ? "bg-brand-green text-brand-dark" : "bg-brand-gray-2 text-brand-dark/60"
                      }`}
                    >
                      {mod.completed === mod.total ? (
                        <Check size={14} strokeWidth={2.4} />
                      ) : (
                        <ChevronRight size={12} strokeWidth={2.2} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-base text-brand-dark">{mod.title}</h4>
                      {mod.desc && <p className="text-xs text-brand-dark/60">{mod.desc}</p>}
                    </div>
                  </div>
                  <div className="module-meta flex items-center gap-2 shrink-0">
                    <CourseModuleProgressBadge
                      completed={mod.completed}
                      total={mod.total}
                      moduleStatus={mod.moduleStatus}
                    />
                    {isOpen ? (
                      <ChevronUp size={16} className="text-brand-dark/60" strokeWidth={1.8} />
                    ) : (
                      <ChevronDown size={16} className="text-brand-dark/60" strokeWidth={1.8} />
                    )}
                  </div>
                </button>

                {isOpen && mod.lessons.length > 0 && (
                  <ul className="divide-y divide-brand-gray-2">
                    {mod.lessons.map((l) => {
                      if (l.status === "test") {
                        const assessmentId = l.assessmentId ?? l.id;
                        return (
                          <li key={l.id} className="flex flex-col gap-2 p-3 px-4 hover:bg-brand-surface-soft/60 bg-[#FFF2F2]/40">
                            <div className="flex items-center gap-2 flex-wrap">
                              <FileText size={16} strokeWidth={1.6} className="text-rose-500 shrink-0" />
                              <div className="min-w-0">
                                <span className="font-medium text-brand-dark text-sm block">{l.assessmentTitle ?? l.title}</span>
                                {l.assessmentSubtitle && (
                                  <span className="text-[10px] text-brand-dark/55 block">{l.assessmentSubtitle}</span>
                                )}
                              </div>
                              <span className="text-[10px] text-rose-500 bg-rose-100 px-1.5 py-0.5 rounded font-bold uppercase shrink-0">
                                {t("questionsBadge", { count: l.testTotal })}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs text-brand-dark/60 font-medium">{l.testLabel}</span>
                              <button
                                data-testid={`take-test-${assessmentId}-btn`}
                                disabled={!canAccessTest(assessmentId)}
                                onClick={() => goTest(assessmentId)}
                                className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold ${
                                  canAccessTest(assessmentId)
                                    ? "bg-rose-100 text-rose-600"
                                    : "bg-brand-gray-2 text-brand-dark/45 cursor-not-allowed"
                                }`}
                              >
                                <ArrowRight size={12} strokeWidth={2} />
                                {t("takeTestBtn")}
                              </button>
                            </div>
                          </li>
                        );
                      }
                      const isProgress = l.status === "progress";
                      const isCompleted = l.status === "completed";
                      const isLocked = l.status === "locked";
                      const canOpen = canAccessLesson(l.id);
                      return (
                        <li
                          key={l.id}
                          className={`flex flex-col gap-2 p-3 px-4 ${isProgress ? "bg-brand-green/15" : "hover:bg-brand-surface-soft/60"}`}
                        >
                          <div className="flex items-center gap-2">
                            {isCompleted ? (
                              <div className="w-4 h-4 rounded-full bg-brand-green flex items-center justify-center shrink-0">
                                <Check size={10} strokeWidth={2.5} className="text-brand-dark" />
                              </div>
                            ) : isProgress ? (
                              <div className="w-4 h-4 rounded-full bg-brand-green flex items-center justify-center shrink-0">
                                <div className="w-1.5 h-1.5 bg-brand-dark rounded-full" />
                              </div>
                            ) : isLocked ? (
                              <Lock size={12} className="text-brand-dark/40 shrink-0" />
                            ) : (
                              <div className="w-4 h-4 rounded-full border-2 border-brand-form-border shrink-0" />
                            )}
                            <span className={`${isProgress ? "font-bold" : "font-medium"} text-brand-dark text-sm`}>{l.title}</span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs text-brand-dark/60 font-medium">
                              {isCompleted
                                ? t("completed")
                                : isProgress
                                  ? t("inProgressLabel")
                                  : isLocked
                                    ? t("locked")
                                    : t("notStarted")}
                            </span>
                            <button
                              data-testid={`open-lesson-${l.id}-btn`}
                              disabled={!canOpen}
                              onClick={() => goLesson(l.id)}
                              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium ${
                                !canOpen
                                  ? "border border-brand-gray-2 text-brand-dark/40 cursor-not-allowed"
                                  : isProgress
                                    ? "btn-pill green !py-1.5"
                                    : "border border-brand-form-border text-brand-dark"
                              }`}
                            >
                              <PlayCircle size={12} strokeWidth={1.7} />
                              {isCompleted ? t("review") : t("openLesson")}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
