import React from "react";
import { useParams } from "react-router-dom";
import {
  LogOut,
  Flag,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Send,
  MessageSquareText,
} from "lucide-react";
import DashboardHeader from "@/components/DashboardHeader";
import TestProgressTracker from "@/components/TestProgressTracker";
import TestAssessmentQuestion from "@/components/TestAssessmentQuestion";
import { useTestAttemptSession } from "@/hooks/useTestAttemptSession";
import { useApp } from "@/context/AppContext";
import { TestAttemptSkeleton } from "@/components/LoadingSkeletons";

export default function TestAttemptDesktop() {
  const { id, testId } = useParams();
  const { t } = useApp();
  const session = useTestAttemptSession(id, testId);

  if (session.loading) {
    return (
      <div className="page-surface min-h-screen flex flex-col bg-white" data-testid="test-attempt-screen">
        <DashboardHeader />
        <TestAttemptSkeleton />
      </div>
    );
  }

  return (
    <div className="page-surface min-h-screen flex flex-col bg-white" data-testid="test-attempt-screen">
      <DashboardHeader />
      <section className="bg-brand-surface-soft border-b border-brand-gray-2">
        <div className="app-shell--wide app-shell py-6 sm:py-7 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-full bg-brand-pink flex items-center justify-center text-brand-dark border border-white shadow-sm shrink-0">
              <MessageSquareText size={22} strokeWidth={1.6} />
            </div>
            <div>
              <h1 className="page-title mb-1">{session.assessment.title}</h1>
              <p className="text-brand-dark/55 font-medium">
                {session.moduleTitle ? `${session.moduleTitle} — ` : ""}
                {session.assessment.subtitle}
              </p>
              <p className="text-xs text-brand-dark/45 mt-1">
                {t("passMark", { score: session.assessment.passingScore })} ·{" "}
                {t("moduleOnly", { count: session.totalCount })}
              </p>
            </div>
          </div>
          <button
            data-testid="exit-test-btn"
            onClick={session.goBack}
            className="btn-pill ghost py-2 px-5 text-sm"
          >
            <LogOut size={14} className="opacity-60" /> {t("exitTest")}
          </button>
        </div>
      </section>

      <main className="app-shell--wide app-shell flex-grow py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
        <aside
          className="col-span-3 bg-white rounded-[1.5em] border border-brand-gray-2 p-6 shadow-sm sticky top-24 min-w-0"
          data-testid="test-sidebar"
        >
          <TestProgressTracker {...session} onJump={session.jumpToQuestion} />
        </aside>

        <div className="col-span-9 bg-white rounded-[1.875em] border border-brand-gray-2 p-10 shadow-sm flex flex-col">
          <div className="flex justify-end mb-4">
            <button
              type="button"
              className="flex items-center gap-2 text-brand-dark/60 font-medium text-sm"
            >
              <Flag size={15} /> {t("flagQuestionShort")}
            </button>
          </div>

          <TestAssessmentQuestion session={session} />

          <div className="mt-6 pt-8 border-t border-brand-gray-2 flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-3 flex-wrap">
              <button
                type="button"
                disabled={!session.canGoPrevious}
                onClick={session.handlePrevious}
                className="btn-pill ghost py-2.5 px-5 text-sm disabled:opacity-40"
              >
                <ChevronLeft size={14} /> {t("previousQuestion")}
              </button>
              <button type="button" onClick={session.handleClear} className="btn-pill ghost py-2.5 px-5 text-sm">
                <RotateCw size={14} /> {t("clearAnswer")}
              </button>
            </div>
            <div className="flex gap-3 flex-wrap">
              <button type="button" onClick={session.handleNext} className="btn-pill pink py-2.5 px-6 text-sm">
                {session.nextLabel} <ChevronRight size={14} />
              </button>
              <button
                data-testid="submit-test-btn"
                onClick={session.handleSubmit}
                className="btn-pill green py-2.5 px-8 text-sm font-semibold"
              >
                <Send size={14} /> {t("submitAssessment")}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
