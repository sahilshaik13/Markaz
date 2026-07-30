import { clearAllTestDrafts } from "@/lib/testDraft";

/** Fired when the API rejects the auth token (401). */
export const STUDENT_SESSION_EXPIRED = "mas:student-session-expired";

const STUDENT_KEYS = [
  "mas_student_token",
  "mas_student_user",
  "mas_student_enrolled",
];

export function clearStudentSessionStorage() {
  STUDENT_KEYS.forEach((k) => localStorage.removeItem(k));
  clearAllTestDrafts();
}

/** Clear storage and notify the app to log out + redirect. */
export function emitStudentSessionExpired() {
  clearStudentSessionStorage();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(STUDENT_SESSION_EXPIRED));
  }
}

export function isAuthPublicPath(pathname) {
  return pathname === "/login" || pathname === "/otp" || pathname.startsWith("/login/");
}
