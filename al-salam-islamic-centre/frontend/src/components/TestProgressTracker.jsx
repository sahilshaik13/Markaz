import React from "react";
import { Check, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { testTrackerStatusLabel } from "@/lib/i18n";

const SEGMENT_COLORS = {
  pending: "bg-brand-gray-2",
  saved: "bg-brand-blue/60",
  current: "bg-brand-green",
  correct: "bg-brand-green",
  incorrect: "bg-rose-400",
};

function QuestionStepIcon({ status, number, compact }) {
  const size = compact ? "w-6 h-6 text-[11px]" : "w-6 h-6 text-xs";

  if (status === "correct") {
    return (
      <span
        className={`${size} rounded-full bg-brand-green border-2 border-brand-green text-brand-dark font-bold flex items-center justify-center shrink-0`}
      >
        {number}
      </span>
    );
  }

  if (status === "incorrect") {
    return (
      <span
        className={`${size} rounded-full bg-rose-100 border-2 border-rose-400 text-rose-700 font-bold flex items-center justify-center shrink-0`}
      >
        {number}
      </span>
    );
  }

  if (status === "current") {
    return (
      <span
        className={`${size} rounded-full bg-brand-green border-2 border-brand-green text-brand-dark font-bold flex items-center justify-center shrink-0 ring-2 ring-brand-green/30`}
      >
        {number}
      </span>
    );
  }

  if (status === "saved") {
    return (
      <span
        className={`${size} rounded-full bg-brand-blue/20 border-2 border-brand-blue/50 text-brand-dark font-bold flex items-center justify-center shrink-0`}
      >
        {number}
      </span>
    );
  }

  return (
    <span
      className={`${size} rounded-full bg-white border-2 border-brand-gray-2 text-brand-dark/45 font-bold flex items-center justify-center shrink-0`}
    >
      {number}
    </span>
  );
}

export default function TestProgressTracker({
  compact = false,
  totalCount,
  checkedCount,
  correctCount,
  incorrectCount,
  progressPercent,
  trackerItems,
  onJump,
}) {
  const { t } = useApp();

  return (
    <div
      data-testid="test-progress-tracker"
      className={`${compact ? "space-y-3" : "space-y-4"} font-body`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-bold text-brand-dark text-sm">{t("assessmentProgress")}</h3>
        <span className="text-xs text-brand-dark/55 tabular-nums">
          {t("checkedOf", { checked: checkedCount, total: totalCount })}
        </span>
      </div>

      <div
        className={`flex w-full rounded-full overflow-hidden gap-1 ${compact ? "h-1.5" : "h-2"}`}
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        {trackerItems.map((item) => (
          <button
            key={item.id}
            type="button"
            title={`${item.label}: ${item.sublabel}`}
            onClick={() => onJump(item.id)}
            className={`flex-1 min-w-[4px] rounded-sm transition-colors duration-300 hover:opacity-80 ${SEGMENT_COLORS[item.trackerStatus]}`}
          />
        ))}
      </div>

      <div className="flex justify-between items-center gap-2 text-xs">
        <span className="font-bold text-brand-dark tabular-nums">
          {t("percentCompleteFull", { percent: progressPercent })}
        </span>
        <span className="text-brand-dark/55 text-end">
          <span className="text-brand-green font-semibold">
            {t("correctLabel", { count: correctCount })}
          </span>
          {incorrectCount > 0 && (
            <>
              {" · "}
              <span className="text-rose-500 font-semibold">
                {t("incorrectLabel", { count: incorrectCount })}
              </span>
            </>
          )}
        </span>
      </div>

      <ol className="relative space-y-0 pt-1">
        <div
          className="absolute start-[11px] top-4 bottom-4 w-px bg-brand-gray-2 pointer-events-none"
          aria-hidden
        />
        {trackerItems.map((item) => {
          const isCurrent = item.trackerStatus === "current";
          const sublabel = testTrackerStatusLabel(item.trackerStatus, t);

          return (
            <li key={item.id} className="relative">
              <button
                type="button"
                onClick={() => onJump(item.id)}
                className={`flex items-center gap-3 w-full text-start rounded-xl transition-colors duration-300 py-2.5 pe-2 ${
                  isCurrent
                    ? "bg-brand-green/20 hover:bg-brand-green/25"
                    : "hover:bg-brand-surface-soft/60"
                }`}
              >
                <QuestionStepIcon
                  status={item.trackerStatus}
                  number={item.number}
                  compact={compact}
                />
                <div className="flex-1 min-w-0 ps-1">
                  <p
                    className={`font-medium leading-tight ${
                      compact ? "text-xs" : "text-sm"
                    } ${isCurrent ? "text-brand-dark" : "text-brand-dark/80"}`}
                  >
                    {item.label}
                  </p>
                  <p className="text-xs text-brand-dark/50 leading-tight mt-0.5">{sublabel}</p>
                </div>
                {item.trackerStatus === "correct" && (
                  <Check size={14} strokeWidth={2.4} className="text-brand-dark/70 shrink-0 me-1" />
                )}
                {item.trackerStatus === "incorrect" && (
                  <X size={14} strokeWidth={2.4} className="text-rose-500 shrink-0 me-1" />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
