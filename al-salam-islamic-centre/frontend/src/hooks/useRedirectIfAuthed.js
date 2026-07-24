import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { postAuthPath } from "@/lib/postAuthPath";

/**
 * If a session already exists, skip login and send members to the dashboard.
 */
export default function useRedirectIfAuthed() {
  const { user, token, enrolledCommunities } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token || !user?.isAuthed) return;
    navigate(
      postAuthPath({
        onboardingComplete: user.onboarding_complete,
        joinedCommunityIds: enrolledCommunities,
      }),
      { replace: true }
    );
  }, [token, user?.isAuthed, user?.onboarding_complete, enrolledCommunities, navigate]);
}
