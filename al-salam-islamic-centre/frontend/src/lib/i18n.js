/** Pick English or Arabic field from mock objects (title / titleAr, etc.) */
export function pickLocalized(item, field, lang) {
  if (!item) return "";
  const arKey = `${field}Ar`;
  if (lang === "ar" && item[arKey]) return item[arKey];
  return item[field] ?? "";
}

/** Replace {{name}} placeholders in translation strings */
export function formatMessage(template, vars = {}) {
  if (!template) return "";
  return Object.entries(vars).reduce(
    (str, [key, value]) => str.replaceAll(`{{${key}}}`, String(value)),
    template
  );
}

const COURSE_TRACKER_SUBLABEL_KEYS = {
  locked: "locked",
  pending: "notStarted",
  progress: "inProgressLabel",
  completed: "completed",
  test_available: "readyAssessment",
  test_passed: "assessmentPassedStatus",
  test_failed: "retryAssessment",
};

export function courseTrackerSublabel(status, t) {
  const key = COURSE_TRACKER_SUBLABEL_KEYS[status];
  return key ? t(key) : "";
}

const TEST_TRACKER_STATUS_KEYS = {
  pending: "notAnswered",
  saved: "answerSaved",
  current: "current",
  correct: "correctStatus",
  incorrect: "incorrectStatus",
};

export function testTrackerStatusLabel(status, t) {
  const key = TEST_TRACKER_STATUS_KEYS[status];
  return key ? t(key) : t("notAnswered");
}

/** Map interest pill key to translation key */
export function interestLabelKey(key) {
  return key === "values" ? "valuesInIslam" : key;
}
