/** Student-app gender / convert segregation helpers (mirrors backend rules). */

export function normalizeGender(value) {
  const g = String(value || "male").trim().toLowerCase();
  if (g === "female" || g === "f" || g === "woman" || g === "women") return "female";
  return "male";
}

export function communityAudience(community) {
  return String(community?.gender || community?.audience || "Mixed").trim();
}

export function liveAudience(liveClass) {
  return String(liveClass?.audience || liveClass?.gender || "Mixed").trim();
}

/** Men/Women Only communities: opposite gender cannot join. Mixed always ok. */
export function canJoinCommunity(profileOrGender, community) {
  const pg =
    typeof profileOrGender === "string"
      ? normalizeGender(profileOrGender)
      : normalizeGender(profileOrGender?.gender);
  const g = communityAudience(community);
  if (g === "Women Only" && pg !== "female") {
    return { ok: false, reason: "This community is for women only." };
  }
  if (g === "Men Only" && pg !== "male") {
    return { ok: false, reason: "This community is for men only." };
  }
  return { ok: true, reason: "" };
}

/** Opposite-gender live classes are invisible (not just locked). */
export function canSeeLiveClass(profileOrGender, liveClass) {
  const pg =
    typeof profileOrGender === "string"
      ? normalizeGender(profileOrGender)
      : normalizeGender(profileOrGender?.gender);
  const aud = liveAudience(liveClass);
  if (aud === "Women Only" && pg !== "female") return false;
  if (aud === "Men Only" && pg !== "male") return false;
  return true;
}

export function isCommunityJoinableForStudent(community, userGender) {
  if (community?.can_join === false) return false;
  if (community?.can_join === true) return true;
  return canJoinCommunity(userGender, community).ok;
}

/**
 * Dashboard "my communities": joined memberships always kept;
 * otherwise only published + joinable for this gender.
 */
export function isPublishedCommunity(community) {
  const status = String(community?.status || "Published").trim().toLowerCase();
  return !status || status === "published";
}

export function filterDashboardCommunities(rows, { enrolledIds = [], userGender } = {}) {
  const list = Array.isArray(rows) ? rows : [];
  const enrolled = new Set((enrolledIds || []).filter(Boolean));

  const isMember = (c) =>
    enrolled.has(c.id) || c.membership_status === "joined";

  const joined = list.filter(isMember);

  if (joined.length > 0) {
    return joined;
  }

  // Fallback browse list only when nothing is enrolled yet
  return list.filter(
    (c) => isPublishedCommunity(c) && isCommunityJoinableForStudent(c, userGender)
  );
}

export function filterLiveClassesForGender(rows, userGender) {
  return (Array.isArray(rows) ? rows : []).filter((r) => canSeeLiveClass(userGender, r));
}
