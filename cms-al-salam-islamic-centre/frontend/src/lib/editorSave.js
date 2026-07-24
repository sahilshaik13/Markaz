export const SAVE_FEEDBACK_MS = 1600;

export function scheduleReturnAfterSave(navigate) {
  window.setTimeout(() => navigate(-1), SAVE_FEEDBACK_MS);
}
