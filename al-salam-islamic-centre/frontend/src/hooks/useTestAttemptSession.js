import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useApp } from "@/context/AppContext";
import { useProgress } from "@/context/ProgressContext";
import { studentApi } from "@/lib/studentApi";
import { mapApiTest } from "@/lib/mapApiContent";
import {
  getAssessment,
  registerAssessment,
  getQuestionCorrectAnswer,
  computeAssessmentScore,
} from "@/lib/assessments";
import { loadTestDraft, saveTestDraft, clearTestDraft } from "@/lib/testDraft";

const EMPTY_SESSION = {
  currentQuestionId: null,
  answers: {},
  revealed: {},
  submitted: false,
  score: null,
};

function sessionFromAssessment(questions, courseId, testId) {
  const draft = loadTestDraft(courseId, testId);
  const firstId = questions[0]?.id ?? null;
  const questionIds = new Set(questions.map((q) => q.id));
  if (!draft) {
    return {
      currentQuestionId: firstId,
      answers: {},
      revealed: {},
      submitted: false,
      score: null,
    };
  }
  const answers = Object.fromEntries(
    Object.entries(draft.answers || {}).filter(([id]) => questionIds.has(id))
  );
  const revealed = Object.fromEntries(
    Object.entries(draft.revealed || {}).filter(([id]) => questionIds.has(id))
  );
  const currentQuestionId = questionIds.has(draft.currentQuestionId)
    ? draft.currentQuestionId
    : firstId;
  return {
    currentQuestionId,
    answers,
    revealed,
    submitted: false,
    score: null,
  };
}

function trackerFor(session, question, currentQuestionId) {
  if (question.id === currentQuestionId) return "current";
  if (session.revealed[question.id]) {
    const correct = question.correct;
    const ans = session.answers[question.id];
    if (correct == null || correct === "") return "saved";
    return String(ans) === String(correct) ? "correct" : "incorrect";
  }
  if (session.answers[question.id] != null) return "saved";
  return "pending";
}

export function useTestAttemptSession(courseId, testId) {
  const navigate = useNavigate();
  const { t, l } = useApp();
  const { canAccessTest, submitTest: submitTestProgress, hydrateCourseUnlock } = useProgress();

  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unlockReady, setUnlockReady] = useState(false);
  const [session, setSession] = useState(EMPTY_SESSION);

  useEffect(() => {
    if (!courseId || !localStorage.getItem("mas_student_token")) {
      setUnlockReady(true);
      return;
    }
    let cancelled = false;
    setUnlockReady(false);
    hydrateCourseUnlock(courseId)
      .catch(() => null)
      .finally(() => {
        if (!cancelled) setUnlockReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, hydrateCourseUnlock]);

  useEffect(() => {
    if (!testId) return;
    let cancelled = false;
    setLoading(true);

    const load = async () => {
      try {
        if (localStorage.getItem("mas_student_token")) {
          const doc = await studentApi.test(testId);
          if (cancelled) return;
          const mapped = mapApiTest(doc);
          registerAssessment(mapped);
          setAssessment(mapped);
          setSession(sessionFromAssessment(mapped.questions || [], courseId, testId));
          return;
        }
      } catch {
        /* fall through to mock */
      }

      try {
        const mock = getAssessment(testId);
        if (cancelled) return;
        const mapped = {
          id: mock.id,
          title: mock.title,
          titleAr: mock.titleAr,
          subtitle: mock.subtitle,
          subtitleAr: mock.subtitleAr,
          passingScore: mock.passingScore,
          moduleId: mock.moduleId,
          questions: mock.questions.map((q, i) => ({
            ...q,
            number: q.number ?? i + 1,
            prompt: q.prompt,
            correct: q.correct,
          })),
        };
        setAssessment(mapped);
        registerAssessment(mock);
        setSession(sessionFromAssessment(mapped.questions, courseId, testId));
      } catch {
        if (!cancelled) setAssessment(null);
      }
    };

    load().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [courseId, testId]);

  useEffect(() => {
    if (loading || !courseId || !testId || !assessment || session.submitted) return;
    saveTestDraft(courseId, testId, {
      currentQuestionId: session.currentQuestionId,
      answers: session.answers,
      revealed: session.revealed,
    });
  }, [session, loading, courseId, testId, assessment]);

  useEffect(() => {
    if (loading || !unlockReady) return;
    if (!testId || !assessment) {
      navigate(`/course/${courseId}`, { replace: true });
      return;
    }
    if (!canAccessTest(courseId, testId)) {
      toast.message(t("finishAssessmentGate"));
      navigate(`/course/${courseId}`, { replace: true });
    }
  }, [courseId, testId, assessment, canAccessTest, navigate, t, loading, unlockReady]);

  const questions = useMemo(() => {
    if (!assessment) return [];
    return assessment.questions.map((q) => ({
      ...q,
      trackerStatus: trackerFor(session, q, session.currentQuestionId),
    }));
  }, [assessment, session]);

  const currentQuestionId = session.currentQuestionId;
  const currentQuestion =
    questions.find((q) => q.id === currentQuestionId) ?? questions[0] ?? null;
  const selected =
    currentQuestionId != null ? session.answers[currentQuestionId] ?? null : null;
  const revealed =
    currentQuestionId != null ? Boolean(session.revealed[currentQuestionId]) : false;

  const correctAnswer = useMemo(() => {
    if (!currentQuestion) return null;
    if (currentQuestion.correct != null) return currentQuestion.correct;
    try {
      return getQuestionCorrectAnswer(testId, currentQuestionId);
    } catch {
      return null;
    }
  }, [currentQuestion, testId, currentQuestionId]);

  const totalCount = questions.length;
  const answeredCount = Object.keys(session.answers).length;
  const checkedCount = Object.keys(session.revealed).filter((id) => session.revealed[id]).length;
  const correctCount = questions.filter((q) => q.trackerStatus === "correct").length;
  const incorrectCount = questions.filter((q) => q.trackerStatus === "incorrect").length;
  const progressPercent = totalCount ? Math.round((checkedCount / totalCount) * 100) : 0;

  const trackerItems = useMemo(
    () =>
      questions.map((q, i) => ({
        id: q.id,
        number: q.number ?? i + 1,
        label: t("questionN", { n: q.number ?? i + 1 }),
        trackerStatus: q.trackerStatus,
      })),
    [questions, t]
  );

  const moduleTitle = assessment?.chapterName || assessment?.moduleId || "";

  const goBack = useCallback(() => navigate(`/course/${courseId}`), [navigate, courseId]);

  const selectOption = useCallback((optionId) => {
    if (currentQuestionId == null) return;
    
    const isInstantAutoAdvance =
      currentQuestion &&
      ["Multiple Choice", "True / False", "True/False", "mcq", "listen_mcq"].includes(
        currentQuestion.type || "Multiple Choice"
      );

    setSession((s) => ({
      ...s,
      answers: { ...s.answers, [currentQuestionId]: optionId },
      revealed: { 
        ...s.revealed, 
        [currentQuestionId]: isInstantAutoAdvance ? true : false 
      },
    }));

    if (isInstantAutoAdvance) {
      setTimeout(() => {
        setSession((s) => {
          if (s.currentQuestionId !== currentQuestionId) return s;
          const idx = questions.findIndex((q) => q.id === currentQuestionId);
          if (idx >= 0 && idx < questions.length - 1) {
            return { ...s, currentQuestionId: questions[idx + 1].id };
          }
          return s;
        });
      }, 1200);
    }
  }, [currentQuestionId, currentQuestion, questions]);

  const handlePrevious = useCallback(() => {
    const idx = questions.findIndex((q) => q.id === currentQuestionId);
    if (idx > 0) {
      setSession((s) => ({ ...s, currentQuestionId: questions[idx - 1].id }));
    }
  }, [questions, currentQuestionId]);

  const handleNext = useCallback(() => {
    if (!selected && selected !== 0 && selected !== false) {
      toast.message(t("selectAnswerFirst"));
      return;
    }
    if (!revealed) {
      setSession((s) => ({
        ...s,
        revealed: { ...s.revealed, [currentQuestionId]: true },
      }));
      const isObjective =
        currentQuestion &&
        ["Multiple Choice", "True / False", "True/False", "mcq", "listen_mcq", "Matching"].includes(
          currentQuestion.type
        );
      if (isObjective && correctAnswer != null && correctAnswer !== "") {
        const isCorrect = String(selected) === String(correctAnswer);
        toast[isCorrect ? "success" : "error"](
          isCorrect ? t("correctAnswerToast") : t("incorrectAnswerToast")
        );
      } else {
        toast.message("Answer saved");
      }
      return;
    }
    const idx = questions.findIndex((q) => q.id === currentQuestionId);
    if (idx < questions.length - 1) {
      setSession((s) => ({ ...s, currentQuestionId: questions[idx + 1].id }));
    } else {
      toast.message(t("lastQuestionReady"));
    }
  }, [
    selected,
    revealed,
    currentQuestionId,
    currentQuestion,
    correctAnswer,
    questions,
    t,
  ]);

  const handleClear = useCallback(() => {
    if (currentQuestionId == null) return;
    setSession((s) => {
      const answers = { ...s.answers };
      const revealedMap = { ...s.revealed };
      delete answers[currentQuestionId];
      delete revealedMap[currentQuestionId];
      return { ...s, answers, revealed: revealedMap };
    });
  }, [currentQuestionId]);

  const handleSubmit = useCallback(async () => {
    if (!testId || !assessment) return;
    const unchecked = totalCount - checkedCount;
    if (unchecked > 0) {
      toast.warning(t("uncheckedWarning", { count: unchecked }));
    }
    try {
      const result = await submitTestProgress(courseId, testId, session.answers);
      clearTestDraft(courseId, testId);
      const score =
        result?.score ??
        (() => {
          try {
            return computeAssessmentScore(
              { answers: session.answers, revealed: session.revealed },
              testId
            );
          } catch {
            return 0;
          }
        })();
      const passMark = assessment.passingScore || 70;
      const passed = result?.passed ?? score >= passMark;
      const title = l(assessment, "title") || assessment.title;
      toast[passed ? "success" : "error"](
        passed
          ? t("assessmentPassedToast", { title, score })
          : t("assessmentSubmittedToast", { title, score, pass: passMark })
      );
      goBack();
    } catch (err) {
      toast.error(err?.message || "Could not submit test");
    }
  }, [
    courseId,
    testId,
    assessment,
    session.answers,
    session.revealed,
    totalCount,
    checkedCount,
    submitTestProgress,
    goBack,
    t,
    l,
  ]);

  const optionClassName = useCallback(
    (optionId) => {
      const isSelected = selected === optionId;
      const isCorrectOption = optionId === correctAnswer;
      if (revealed) {
        if (correctAnswer != null && correctAnswer !== "" && isCorrectOption)
          return "border-brand-green bg-brand-green/15 ring-1 ring-brand-green";
        if (isSelected && !isCorrectOption)
          return "border-rose-400 bg-rose-50 ring-1 ring-rose-300";
        return "border-brand-gray-2 opacity-70";
      }
      if (isSelected) return "border-brand-green bg-brand-green/10";
      return "border-brand-gray-2 hover:border-brand-blue";
    },
    [selected, revealed, correctAnswer]
  );

  const jumpToQuestion = useCallback((questionId) => {
    setSession((s) => ({ ...s, currentQuestionId: questionId }));
  }, []);

  const currentQuestionNumber =
    currentQuestion?.number ??
    (currentQuestionId ? questions.findIndex((q) => q.id === currentQuestionId) + 1 : 0);

  return useMemo(
    () => ({
      loading: loading || !unlockReady,
      assessment: assessment
        ? {
            ...assessment,
            title: l(assessment, "title") || assessment.title || "",
            subtitle: l(assessment, "subtitle") || assessment.subtitle || "",
          }
        : { title: "", subtitle: "", passingScore: 70, moduleId: "" },
      questions,
      currentQuestion,
      currentQuestionId,
      currentQuestionNumber,
      selected,
      revealed,
      correctAnswer,
      answeredCount,
      checkedCount,
      correctCount,
      incorrectCount,
      totalCount,
      progressPercent,
      trackerItems,
      moduleTitle,
      goBack,
      selectOption,
      handlePrevious,
      handleNext,
      handleClear,
      handleSubmit,
      optionClassName,
      jumpToQuestion,
      canGoPrevious: questions.findIndex((q) => q.id === currentQuestionId) > 0,
      nextLabel: revealed ? t("nextQuestion") : t("checkAnswer"),
      isListenQuestion: currentQuestion?.type === "listen_mcq",
    }),
    [
      loading,
      unlockReady,
      assessment,
      questions,
      currentQuestion,
      currentQuestionId,
      currentQuestionNumber,
      selected,
      revealed,
      correctAnswer,
      answeredCount,
      checkedCount,
      correctCount,
      incorrectCount,
      totalCount,
      progressPercent,
      trackerItems,
      moduleTitle,
      goBack,
      selectOption,
      handlePrevious,
      handleNext,
      handleClear,
      handleSubmit,
      optionClassName,
      jumpToQuestion,
      t,
      l,
    ]
  );
}
