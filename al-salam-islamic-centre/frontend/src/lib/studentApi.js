import { resolveApiBase } from "@/lib/apiBase";
import { emitStudentSessionExpired, isAuthPublicPath } from "@/lib/session";

const API_BASE = resolveApiBase();

function authHeaders() {
  const token = localStorage.getItem("mas_student_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function handleUnauthorized(path) {
  // Don't treat failed login as an expired session.
  if (String(path || "").includes("/auth/")) return;
  const onLogin =
    typeof window !== "undefined" && isAuthPublicPath(window.location.pathname);
  if (!onLogin) emitStudentSessionExpired();
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
        ...(options.headers || {}),
      },
    });
  } catch (err) {
    throw new Error(
      err?.message?.includes("Failed to fetch")
        ? "Cannot reach the Markaz API. Is the backend running on port 8000?"
        : err?.message || "Network error"
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) handleUnauthorized(path);
    const detail = data.detail || data.message || res.statusText;
    throw new Error(
      res.status === 401
        ? "Your session has ended. Please sign in again."
        : typeof detail === "string"
          ? detail
          : JSON.stringify(detail)
    );
  }
  return data;
}

export const studentApi = {
  demoLogin: (email, password) =>
    request("/auth/demo-login", {
      method: "POST",
      body: JSON.stringify({ email, password, role: "student" }),
    }),
  me: () => request("/me"),
  patchMe: (payload) =>
    request("/me", { method: "PATCH", body: JSON.stringify(payload) }),
  communities: () => request("/communities"),
  community: (id) => request(`/communities/${id}`),
  joinCommunity: (id) => request(`/communities/${id}/join`, { method: "POST", body: "{}" }),
  courses: (communityId) =>
    request(communityId ? `/courses?community_id=${encodeURIComponent(communityId)}` : "/courses"),
  course: (id) => request(`/courses/${id}`),
  chapter: (id) => request(`/chapters/${id}`),
  lesson: (id) => request(`/lessons/${id}`),
  test: (id) => request(`/tests/${id}`),
  submitTest: (id, payload) =>
    request(`/tests/${id}/submit`, { method: "POST", body: JSON.stringify(payload) }),
  liveClasses: () => request("/live-classes"),
  trackClick: (payload) =>
    request("/events/click", { method: "POST", body: JSON.stringify(payload) }).catch(() => null),
  progress: () => request("/progress"),
  courseProgress: (courseId) => request(`/progress/course/${courseId}`),
  completeLesson: (courseId, lessonId) =>
    request("/progress/lessons/complete", {
      method: "POST",
      body: JSON.stringify({ course_id: courseId, lesson_id: lessonId }),
    }),
};

export default studentApi;
