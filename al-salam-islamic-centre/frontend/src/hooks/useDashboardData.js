import { useEffect } from "react";
import useSWR from "swr";
import { useApp } from "@/context/AppContext";
import { studentApi } from "@/lib/studentApi";
import { mapApiCommunity, pickUpcomingLiveClass } from "@/lib/mapApiContent";
import {
  filterDashboardCommunities,
  filterLiveClassesForGender,
} from "@/lib/genderGuardrails";

async function fetchDashboard(userGender) {
  const [communityPayload, liveRows] = await Promise.all([
    studentApi.communities(),
    studentApi.liveClasses().catch(() => []),
  ]);

  const rows = communityPayload?.communities || [];
  const fromApi = rows
    .filter((c) => c.membership_status === "joined")
    .map((c) => c.id);

  const base = filterDashboardCommunities(rows, {
    enrolledIds: fromApi,
    userGender,
  });

  const withCourses = await Promise.all(
    base.map(async (c) => {
      // Prefer light course list over full community tree (tree still TTL-cached server-side when needed).
      try {
        const courses = await studentApi.courses(c.id);
        return mapApiCommunity(c, Array.isArray(courses) ? courses : []);
      } catch {
        try {
          const detail = await studentApi.community(c.id);
          return mapApiCommunity(
            { ...c, ...detail, membership_status: c.membership_status },
            detail?.courses || []
          );
        } catch {
          return mapApiCommunity(c, []);
        }
      }
    })
  );

  const visibleLive = filterLiveClassesForGender(
    Array.isArray(liveRows) ? liveRows : [],
    userGender
  );

  return {
    communities: withCourses.filter(Boolean),
    liveClass: pickUpcomingLiveClass(visibleLive),
    fromApi,
  };
}

/**
 * Loads dashboard communities + courses + next live class from the shared Markaz API,
 * with gender segregation applied (joined communities preferred).
 * Cached via SWR (no refetch on tab focus; deduped across navigations).
 */
export function useDashboardData() {
  const { setEnrolledCommunities, token, user } = useApp();
  const gender = user?.gender || "male";

  const { data, error, isLoading, mutate } = useSWR(
    token ? ["student-dashboard", gender] : null,
    () => fetchDashboard(gender)
  );

  useEffect(() => {
    const fromApi = data?.fromApi;
    if (!fromApi?.length) return;
    setEnrolledCommunities((prev) => {
      const merged = Array.from(new Set([...(prev || []), ...fromApi]));
      if (
        merged.length === (prev || []).length &&
        merged.every((id) => (prev || []).includes(id))
      ) {
        return prev;
      }
      return merged;
    });
  }, [data?.fromApi, setEnrolledCommunities]);

  return {
    communities: data?.communities || [],
    liveClass: data?.liveClass ?? null,
    loading: Boolean(token) && isLoading && !data,
    error: error?.message || "",
    reload: () => mutate(),
  };
}
