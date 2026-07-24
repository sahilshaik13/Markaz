import React from "react";
import { Check, FileText, Lock } from "lucide-react";
import { useApp } from "@/context/AppContext";

const SEGMENT_COLORS = {
  locked: "bg-brand-gray-2",
  pending: "bg-brand-gray-2",
  progress: "bg-brand-blue/80",
  completed: "bg-brand-green",
  test_available: "bg-rose-200",
  test_passed: "bg-brand-green",
  test_failed: "bg-rose-400",
};

export default function CoursePathTracker({
  compact = false,
  progress,
  trackerItems,
  onJumpLesson,
  onJumpTest,
}) {
  const { t } = useApp();
  const { completed, total, percent, lessonsCompleted, assessmentsPassed, assessmentsTotal } =
    progress;

  return (
    <div data-testid="course-path-tracker" className={compact ? "space-y-2" : "space-y-3"}>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className={`font-bold text-brand-dark ${compact ? "text-xs" : "text-sm"}`}>
          {t("courseProgress")}
        </span>
        <span className={`text-brand-dark/60 ${compact ? "text-[10px]" : "text-xs"}`}>
          {t("moduleSteps", { completed, total })}
        </span>
      </div>

      <div
        className={`flex w-full rounded-full overflow-hidden gap-0.5 ${compact ? "h-1.5" : "h-2"}`}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {trackerItems.map((item) => (
          <button
            key={`${item.type}-${item.id}`}
            type="button"
            title={`${item.label}: ${item.sublabel}`}
            disabled={item.trackerStatus === "locked"}
            onClick={() => {
              if (item.trackerStatus === "locked") return;
              if (item.type === "test") onJumpTest(item.id);
              else onJumpLesson(item.id);
            }}
            className={`flex-1 min-w-[3px] transition-colors duration-300 disabled:cursor-not-allowed ${
              SEGMENT_COLORS[item.trackerStatus] ?? SEGMENT_COLORS.pending
            }`}
          />
        ))}
      </div>

      <div className={`flex justify-between gap-2 ${compact ? "text-[10px]" : "text-xs"}`}>
        <span className="font-bold text-brand-dark">
          {t("percentCompleteFull", { percent })}
        </span>
        <span className="text-brand-dark/55 text-end">
          {t("lessonsAndAssessments", {
            lessons: lessonsCompleted,
            passed: assessmentsPassed,
            total: assessmentsTotal,
          })}
        </span>
      </div>

      {!compact && (
        <ul className="flex flex-wrap gap-2 pt-1">
          {trackerItems
            .filter(
              (item) =>
                item.trackerStatus === "progress" || item.trackerStatus === "test_available"
            )
            .slice(0, 2)
            .map((item) => (
              <li
                key={`chip-${item.type}-${item.id}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-green/20 text-[11px] font-medium text-brand-dark"
              >
                {item.type === "test" ? (
                  <FileText size={11} className="text-rose-500" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                )}
                {t("upNextChip", { title: item.label })}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

export function CourseModuleProgressBadge({ completed, total, moduleStatus }) {
  const { t } = useApp();

  if (moduleStatus === "locked") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-brand-dark/45 font-medium">
        <Lock size={12} /> {t("locked")}
      </span>
    );
  }
  if (completed === total) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-brand-dark font-medium">
        <Check size={12} strokeWidth={2.4} /> {t("moduleComplete")}
      </span>
    );
  }
  return (
    <span className="text-xs text-brand-dark/60 font-medium">
      {t("moduleSteps", { completed, total })}
    </span>
  );
}
