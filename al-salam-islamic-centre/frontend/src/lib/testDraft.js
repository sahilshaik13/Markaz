const DRAFT_PREFIX = "mas_test_draft:";

function draftKey(courseId, testId) {
  let userPart = "anon";
  try {
    const raw = localStorage.getItem("mas_student_user");
    const user = raw ? JSON.parse(raw) : null;
    userPart = user?.id || user?.email || "anon";
  } catch {
    /* ignore */
  }
  return `${DRAFT_PREFIX}${userPart}:${courseId}:${testId}`;
}

export function loadTestDraft(courseId, testId) {
  if (typeof window === "undefined" || !courseId || !testId) return null;
  try {
    const raw = localStorage.getItem(draftKey(courseId, testId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return {
      currentQuestionId: parsed.currentQuestionId ?? null,
      answers: parsed.answers && typeof parsed.answers === "object" ? parsed.answers : {},
      revealed: parsed.revealed && typeof parsed.revealed === "object" ? parsed.revealed : {},
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return null;
  }
}

export function saveTestDraft(courseId, testId, draft) {
  if (typeof window === "undefined" || !courseId || !testId) return;
  try {
    const answers = draft?.answers || {};
    const revealed = draft?.revealed || {};
    const hasProgress =
      Object.keys(answers).length > 0 ||
      Object.keys(revealed).some((id) => revealed[id]) ||
      Boolean(draft?.currentQuestionId);
    if (!hasProgress) {
      localStorage.removeItem(draftKey(courseId, testId));
      return;
    }
    localStorage.setItem(
      draftKey(courseId, testId),
      JSON.stringify({
        currentQuestionId: draft.currentQuestionId ?? null,
        answers,
        revealed,
        updatedAt: Date.now(),
      })
    );
  } catch {
    /* quota or private mode */
  }
}

export function clearTestDraft(courseId, testId) {
  if (typeof window === "undefined" || !courseId || !testId) return;
  try {
    localStorage.removeItem(draftKey(courseId, testId));
  } catch {
    /* ignore */
  }
}

/** Clear every assessment draft (e.g. on logout). */
export function clearAllTestDrafts() {
  if (typeof window === "undefined") return;
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && key.startsWith(DRAFT_PREFIX)) keys.push(key);
    }
    keys.forEach((key) => localStorage.removeItem(key));
  } catch {
    /* ignore */
  }
}
