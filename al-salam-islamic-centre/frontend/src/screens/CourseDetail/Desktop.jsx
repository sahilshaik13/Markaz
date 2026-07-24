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
import { useApp } from "@/context/AppContext";
import { useCourseDetailScreen } from "@/hooks/useCourseDetailScreen";

export default function CourseDetailDesktop() {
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
      <div className="page-surface min-h-screen flex flex-col bg-white" data-testid="course-detail-screen">
        <DashboardHeader />
        <main className="flex-grow max-w-[1280px] mx-auto w-full px-10 py-12">
          <p className="text-brand-dark/55">Loading course…</p>
        </main>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="page-surface min-h-screen flex flex-col bg-white" data-testid="course-detail-screen">
        <DashboardHeader />
        <main className="flex-grow max-w-[1280px] mx-auto w-full px-10 py-12">
          <p className="text-red-600 mb-4">{error || "Course not found"}</p>
          <button type="button" className="btn-pill green" onClick={() => navigate("/dashboard")}>
            {t("backDashboard")}
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="page-surface min-h-screen flex flex-col bg-white" data-testid="course-detail-screen">
      <DashboardHeader />

      <main className="flex-grow max-w-[1280px] mx-auto w-full px-10 py-12">
        <div className="flex items-center gap-5 text-sm mb-6 flex-wrap">
          <a
            href="/dashboard"
            data-testid="back-to-dashboard-link"
            onClick={(e) => {
              e.preventDefault();
              navigate("/dashboard");
            }}
            className="inline-flex items-center gap-2 text-brand-dark/65 hover:text-brand-dark transition-colors duration-500 font-medium"
          >
            {isRTL ? <ArrowLeft size={16} className="rotate-180" /> : <ArrowLeft size={16} />}
            {t("backDashboard")}
          </a>
        </div>

        <section className="bg-white rounded-[2em] p-10 mb-10 shadow-sm border border-brand-gray-2 relative overflow-hidden" data-testid="course-hero">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-brand-green/15 rounded-full blur-3xl pointer-events-none" />
          <div className="grid grid-cols-12 gap-10 relative">
            <div className="col-span-7">
              <div className="flex items-start gap-6 mb-6">
                <div className="w-24 h-24 bg-brand-green/40 rounded-2xl flex items-center justify-center shrink-0">
                  <BookOpen size={44} strokeWidth={1.4} className="text-brand-dark" />
                </div>
                <div>
                  <span className="inline-block px-3 py-1 bg-brand-green/40 text-brand-dark text-xs font-bold rounded-full mb-3 uppercase tracking-wide">
                    {course.category || "COURSE"}
                  </span>
                  <h2 className="page-title mb-2">{l(course, "title")}</h2>
                  <p className="text-xl text-brand-dark/65 font-medium">{l(course, "subtitle")}</p>
                </div>
              </div>
              <p className="text-brand-dark/85 text-base leading-relaxed mb-7 max-w-xl">
                {t("courseIntro")}
              </p>
              <div className="inline-flex items-center gap-3 bg-white/90 backdrop-blur-sm p-2 pe-4 rounded-full border border-white shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop&crop=faces"
                  alt="Teacher"
                  className="w-12 h-12 rounded-full object-cover shadow-sm"
                />
                <div>
                  <h4 className="font-bold text-sm text-brand-dark">Course teacher</h4>
                  <p className="text-xs text-brand-dark/60">{t("quranTeacher")}</p>
                </div>
              </div>
            </div>

            <div className="col-span-5 flex flex-col justify-center">
              <CoursePathTracker
                progress={progress}
                trackerItems={trackerItems}
                onJumpLesson={goLesson}
                onJumpTest={goTest}
              />
              <button
                data-testid="start-continue-course-btn"
                onClick={handleContinue}
                className="btn-pill green w-full py-3.5 text-[15px] mt-4"
              >
                <PlayCircle size={18} strokeWidth={1.7} />
                {continueLabel}
              </button>
            </div>
          </div>
        </section>

        <h3 className="section-title mb-5">{t("learningPath")}</h3>
        <div className="flex flex-col gap-4">
          {courseModules.map((mod) => {
            const isOpen = expanded[mod.id];
            return (
              <div
                key={mod.id}
                data-testid={`module-${mod.id}`}
                className={`bg-white rounded-[1.5em] border overflow-hidden shadow-sm transition-all duration-500 ${
                  mod.moduleStatus === "locked"
                    ? "border-brand-gray-2/80 opacity-75"
                    : "border-brand-gray-2"
                }`}
              >
                <button
                  onClick={() => setExpanded((e) => ({ ...e, [mod.id]: !e[mod.id] }))}
                  className="w-full p-6 flex items-center justify-between hover:bg-brand-surface-soft/60 transition-colors duration-500"
                >
                  <div className="flex items-center gap-4 text-start">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        mod.completed === mod.total ? "bg-brand-green text-brand-dark" : "bg-brand-gray-2 text-brand-dark/60"
                      }`}
                    >
                      {mod.completed === mod.total ? (
                        <Check size={16} strokeWidth={2.4} />
                      ) : (
                        <ChevronRight size={14} strokeWidth={2.2} />
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-brand-dark">{mod.title}</h4>
                      {mod.desc && <p className="text-sm text-brand-dark/60">{mod.desc}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <CourseModuleProgressBadge
                      completed={mod.completed}
                      total={mod.total}
                      moduleStatus={mod.moduleStatus}
                    />
                    {isOpen ? (
                      <ChevronUp size={18} className="text-brand-dark/60" strokeWidth={1.8} />
                    ) : (
                      <ChevronDown size={18} className="text-brand-dark/60" strokeWidth={1.8} />
                    )}
                  </div>
                </button>

                {isOpen && mod.lessons.length > 0 && (
                  <ul className="divide-y divide-brand-gray-2">
                    {mod.lessons.map((l) => {
                      if (l.status === "test") {
                        const assessmentId = l.assessmentId ?? l.id;
                        return (
                          <li
                            key={l.id}
                            className="flex flex-row items-center justify-between p-4 px-6 hover:bg-brand-surface-soft/60 bg-[#FFF2F2]/40 transition-colors duration-500 gap-3"
                          >
                            <div className="flex items-center gap-4 min-w-0">
                              <FileText size={20} strokeWidth={1.6} className="text-rose-500 shrink-0" />
                              <div className="min-w-0">
                                <span className="font-medium text-brand-dark block">{l.assessmentTitle ?? l.title}</span>
                                {l.assessmentSubtitle && (
                                  <span className="text-xs text-brand-dark/55 block truncate">{l.assessmentSubtitle}</span>
                                )}
                              </div>
                              <span className="text-[11px] text-rose-500 bg-rose-100 px-2 py-1 rounded font-bold uppercase tracking-wider shrink-0">
                                {t("questionsBadge", { count: l.testTotal })}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 shrink-0">
                              <span className="text-sm text-brand-dark/60 font-medium">{l.testLabel}</span>
                              <button
                                data-testid={`take-test-${assessmentId}-btn`}
                                disabled={!canAccessTest(assessmentId)}
                                onClick={() => goTest(assessmentId)}
                                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold transition-colors duration-500 ${
                                  canAccessTest(assessmentId)
                                    ? "bg-rose-100 text-rose-600 hover:bg-rose-200"
                                    : "bg-brand-gray-2 text-brand-dark/45 cursor-not-allowed"
                                }`}
                              >
                                <ArrowRight size={14} strokeWidth={2} />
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
                          className={`flex flex-row items-center justify-between p-4 px-6 transition-colors duration-500 gap-3 ${
                            isProgress ? "bg-brand-green/15" : "hover:bg-brand-surface-soft/60"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            {isCompleted ? (
                              <div className="w-5 h-5 rounded-full bg-brand-green flex items-center justify-center shrink-0">
                                <Check size={12} strokeWidth={2.5} className="text-brand-dark" />
                              </div>
                            ) : isProgress ? (
                              <div className="w-5 h-5 rounded-full bg-brand-green flex items-center justify-center shrink-0">
                                <div className="w-2 h-2 bg-brand-dark rounded-full" />
                              </div>
                            ) : isLocked ? (
                              <Lock size={14} className="text-brand-dark/40 shrink-0" />
                            ) : (
                              <div className="w-5 h-5 rounded-full border-2 border-brand-form-border shrink-0" />
                            )}
                            <span className={`${isProgress ? "font-bold" : "font-medium"} text-brand-dark`}>{l.title}</span>
                            <span className="inline-flex items-center gap-1 text-xs text-brand-dark/55 bg-brand-gray-2 px-2 py-1 rounded">
                              <BookOpen size={12} strokeWidth={1.6} /> Lesson
                            </span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-brand-dark/60 font-medium">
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
                              className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-500 ${
                                !canOpen
                                  ? "border border-brand-gray-2 text-brand-dark/40 cursor-not-allowed"
                                  : isProgress
                                    ? "btn-pill green !py-2"
                                    : "border border-brand-form-border hover:bg-brand-surface-soft/60 text-brand-dark"
                              }`}
                            >
                              <PlayCircle size={14} strokeWidth={1.7} />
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
