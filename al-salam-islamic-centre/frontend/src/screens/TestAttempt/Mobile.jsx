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

export default function TestAttemptMobile() {
  const { id, testId } = useParams();
  const { t } = useApp();
  const session = useTestAttemptSession(id, testId);

  if (session.loading) {
    return (
      <div className="page-surface bg-white" data-testid="test-attempt-screen">
        <DashboardHeader />
        <main className="m-page w-full">
          <TestAttemptSkeleton />
        </main>
      </div>
    );
  }

  return (
    <div className="page-surface bg-white" data-testid="test-attempt-screen">
      <DashboardHeader />
      <section className="bg-brand-surface-soft border-b border-brand-gray-2 test-progress-mobile">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-full bg-brand-pink flex items-center justify-center shrink-0">
              <MessageSquareText size={18} strokeWidth={1.6} />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-display text-brand-dark truncate">{session.assessment.title}</h1>
              <p className="text-xs text-brand-dark/55 truncate">
                {session.moduleTitle ? `${session.moduleTitle} · ` : ""}
                {session.assessment.subtitle}
              </p>
            </div>
          </div>
          <button
            data-testid="exit-test-btn"
            onClick={session.goBack}
            className="btn-pill ghost py-1.5 px-3 text-xs shrink-0"
          >
            <LogOut size={12} /> {t("exitShort")}
          </button>
        </div>
        <div className="mt-3">
          <TestProgressTracker compact {...session} onJump={session.jumpToQuestion} />
        </div>
      </section>

      <main className="m-page w-full">
        <div className="bg-white rounded-[1.25em] border border-brand-gray-2 p-4 shadow-sm">
          <div className="flex justify-end mb-2">
            <button type="button" className="flex items-center gap-1 text-brand-dark/60 text-xs font-medium">
              <Flag size={12} /> {t("flag")}
            </button>
          </div>

          <TestAssessmentQuestion session={session} compact />

          <div className="flex flex-col gap-2 pt-4 border-t border-brand-gray-2">
            <button
              type="button"
              disabled={!session.canGoPrevious}
              onClick={session.handlePrevious}
              className="btn-pill ghost py-2.5 text-sm w-full disabled:opacity-40"
            >
              <ChevronLeft size={14} /> {t("previousQuestion")}
            </button>
            <button type="button" onClick={session.handleClear} className="btn-pill ghost py-2.5 text-sm w-full">
              <RotateCw size={14} /> {t("clearAnswer")}
            </button>
            <button type="button" onClick={session.handleNext} className="btn-pill pink py-2.5 text-sm w-full">
              {session.nextLabel} <ChevronRight size={14} />
            </button>
            <button
              data-testid="submit-test-btn"
              onClick={session.handleSubmit}
              className="btn-pill green py-2.5 text-sm w-full font-semibold"
            >
              <Send size={14} /> {t("submitAssessment")}
            </button>
          </div>
        </div>

        <details className="mt-4 bg-white rounded-xl border border-brand-gray-2 p-3" data-testid="test-sidebar">
          <summary className="text-sm font-bold text-brand-dark cursor-pointer">{t("fullProgressTracker")}</summary>
          <div className="mt-3">
            <TestProgressTracker compact {...session} onJump={session.jumpToQuestion} />
          </div>
        </details>
      </main>
    </div>
  );
}
