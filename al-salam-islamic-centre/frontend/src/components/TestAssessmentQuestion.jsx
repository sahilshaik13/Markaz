import React from "react";
import { Play, Headphones } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { pickLocalized } from "@/lib/i18n";

/**
 * Renders Google-Forms-style question types:
 * Multiple Choice / True-False / listen_mcq / Short Answer / Long Answer / Matching
 */
export default function TestAssessmentQuestion({ session, compact = false }) {
  const { currentQuestion, currentQuestionId, totalCount, selected, optionClassName, selectOption } =
    session;
  const { t, lang } = useApp();

  if (!currentQuestion) return null;

  const type = currentQuestion.type || "Multiple Choice";
  const showAudio = type === "listen_mcq" && currentQuestion.audioLabel;
  const prompt = pickLocalized(currentQuestion, "prompt", lang);
  const audioLabel = pickLocalized(currentQuestion, "audioLabel", lang);
  const options = currentQuestion.options || [];
  const isChoice =
    type === "Multiple Choice" ||
    type === "True / False" ||
    type === "True/False" ||
    type === "mcq" ||
    type === "listen_mcq";
  const isShort = type === "Short Answer";
  const isLong = type === "Long Answer";
  const isMatching = type === "Matching";

  return (
    <>
      <div className={`flex flex-wrap items-center gap-2 ${compact ? "mb-4" : "mb-8"}`}>
        <span
          className={`bg-brand-pink/40 text-brand-dark rounded-full font-semibold ${
            compact ? "px-3 py-1 text-xs" : "px-4 py-1.5 text-sm"
          }`}
        >
          {t("questionOfTotal", {
            n: session.currentQuestionNumber || currentQuestionId,
            total: totalCount,
          })}
        </span>
        <span className="text-xs text-brand-dark/50 uppercase tracking-wide">{type}</span>
        {showAudio && (
          <div className={`flex items-center gap-2 text-brand-dark font-medium ${compact ? "text-xs" : "text-sm"}`}>
            <Headphones size={compact ? 14 : 16} /> {t("listenRespond")}
          </div>
        )}
      </div>

      {showAudio && (
        <div
          className={`border border-brand-gray-2 bg-brand-surface-soft mb-5 ${
            compact ? "rounded-xl p-4 mb-5" : "rounded-[1.875em] p-6 mb-10"
          }`}
        >
          <div className={`flex items-center gap-3 ${compact ? "" : "gap-5 mb-4"}`}>
            <button
              type="button"
              className={`rounded-full bg-brand-green flex items-center justify-center shrink-0 ${
                compact ? "h-11 w-11" : "h-14 w-14"
              }`}
            >
              <Play size={compact ? 18 : 20} strokeWidth={2} />
            </button>
            <div className={`flex items-center overflow-hidden gap-[2px] flex-1 ${compact ? "h-8" : "h-10"}`}>
              {[...Array(compact ? 40 : 80)].map((_, i) => (
                <span
                  key={i}
                  style={{ height: `${8 + (i % 5) * 3}px` }}
                  className={`w-[2px] rounded-full ${i < 16 ? "bg-brand-green" : "bg-brand-gray-2"}`}
                />
              ))}
            </div>
          </div>
          <p className={`text-brand-dark/70 border-t border-brand-gray-2 pt-2 ${compact ? "text-xs" : "text-sm"}`}>
            {audioLabel}
          </p>
        </div>
      )}

      <h2
        className={`font-semibold text-brand-dark ${
          compact ? "text-base mb-4 leading-snug" : "section-title mb-6"
        }`}
      >
        {prompt}
      </h2>

      {isChoice && (
        <div className={`space-y-3 ${compact ? "mb-5" : "space-y-4 mb-8"}`}>
          {options.map((o) => (
            <label
              key={o.id}
              data-testid={`verse-option-${o.id}`}
              className={`flex items-start gap-3 border-2 cursor-pointer ${
                compact
                  ? `verse-option-mobile ${optionClassName(o.id)}`
                  : `items-center p-5 rounded-[1.875em] ${optionClassName(o.id)}`
              }`}
            >
              <input
                type="radio"
                checked={selected === o.id}
                onChange={() => selectOption(o.id)}
                name={`assessment_${currentQuestionId}`}
                className={`accent-brand-green-deep shrink-0 ${compact ? "h-4 w-4 mt-1" : "h-5 w-5"}`}
              />
              <span className={`block w-full ${compact ? "verse-text text-brand-dark" : "ms-5 text-brand-dark text-base"}`}>
                {pickLocalized(o, "text", lang) || o.text}
              </span>
            </label>
          ))}
        </div>
      )}

      {(isShort || isLong) && (
        <div className={compact ? "mb-5" : "mb-8"}>
          {isShort ? (
            <input
              type="text"
              data-testid="short-answer-input"
              value={typeof selected === "string" ? selected : ""}
              onChange={(e) => selectOption(e.target.value)}
              placeholder="Type your answer"
              className="w-full rounded-2xl border-2 border-brand-gray-2 px-4 py-3 focus:outline-none focus:border-brand-green"
            />
          ) : (
            <textarea
              data-testid="long-answer-input"
              rows={compact ? 4 : 6}
              value={typeof selected === "string" ? selected : ""}
              onChange={(e) => selectOption(e.target.value)}
              placeholder="Write your answer"
              className="w-full rounded-2xl border-2 border-brand-gray-2 px-4 py-3 focus:outline-none focus:border-brand-green resize-y"
            />
          )}
        </div>
      )}

      {isMatching && (
        <div className={`space-y-3 ${compact ? "mb-5" : "mb-8"}`}>
          {(currentQuestion.pairs || options).map((pair, idx) => {
            const left = pair.left || pair.text || pair.id;
            const choices = pair.choices || currentQuestion.matchOptions || options;
            const value = (selected && selected[pair.id || idx]) || "";
            return (
              <div key={pair.id || idx} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                <div className="flex-1 rounded-xl border border-brand-gray-2 px-3 py-2 text-sm text-brand-dark bg-white">
                  {left}
                </div>
                <select
                  className="flex-1 rounded-xl border-2 border-brand-gray-2 px-3 py-2 text-sm"
                  value={value}
                  onChange={(e) => {
                    const next = { ...(typeof selected === "object" && selected ? selected : {}), [pair.id || idx]: e.target.value };
                    selectOption(next);
                  }}
                >
                  <option value="">Select…</option>
                  {choices.map((c) => (
                    <option key={c.id || c} value={c.id || c}>
                      {c.text || c.right || c}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
