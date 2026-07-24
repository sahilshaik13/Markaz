/**
 * Where to send a student after auth / session restore.
 * Members skip community browse and go straight to the dashboard.
 */
export function postAuthPath({ onboardingComplete, joinedCommunityIds = [] } = {}) {
  if (!onboardingComplete) return "/onboarding";
  if (Array.isArray(joinedCommunityIds) && joinedCommunityIds.length > 0) {
    return "/dashboard";
  }
  return "/communities";
}
