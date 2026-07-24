export const CMS_SESSION_EXPIRED = "mas:cms-session-expired";

const CMS_KEYS = ["mas_token", "mas_user"];

export function clearCmsSessionStorage() {
  CMS_KEYS.forEach((k) => localStorage.removeItem(k));
}

export function emitCmsSessionExpired() {
  clearCmsSessionStorage();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(CMS_SESSION_EXPIRED));
  }
}

export function isCmsAuthPublicPath(pathname) {
  return pathname === "/login" || pathname.startsWith("/login/");
}
