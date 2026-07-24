import { useCallback, useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { studentApi } from "@/lib/studentApi";
import { mapApiCommunity, pickUpcomingLiveClass } from "@/lib/mapApiContent";
import {
  filterDashboardCommunities,
  filterLiveClassesForGender,
} from "@/lib/genderGuardrails";

/**
 * Loads dashboard communities + courses + next live class from the shared Markaz API,
 * with gender segregation applied (joined communities preferred).
 */
export function useDashboardData() {
  const { enrolledCommunities, setEnrolledCommunities, token, user } = useApp();
  const [communities, setCommunities] = useState([]);
  const [liveClass, setLiveClass] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [communityPayload, liveRows] = await Promise.all([
        studentApi.communities(),
        studentApi.liveClasses().catch(() => []),
      ]);

      const rows = communityPayload?.communities || [];

      // Keep local enrolled list in sync with API membership_status
      const fromApi = rows
        .filter((c) => c.membership_status === "joined")
        .map((c) => c.id);

      const enrolledIds = Array.from(
        new Set([...(enrolledCommunities || []), ...fromApi])
      );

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

      const base = filterDashboardCommunities(rows, {
        enrolledIds,
        userGender: user?.gender,
      });

      const withCourses = await Promise.all(
        base.map(async (c) => {
          try {
            const detail = await studentApi.community(c.id);
            const courses = detail?.courses || [];
            return mapApiCommunity(
              { ...c, ...detail, membership_status: c.membership_status },
              courses
            );
          } catch {
            try {
              const courses = await studentApi.courses(c.id);
              return mapApiCommunity(c, Array.isArray(courses) ? courses : []);
            } catch {
              return mapApiCommunity(c, []);
            }
          }
        })
      );

      setCommunities(withCourses.filter(Boolean));

      const visibleLive = filterLiveClassesForGender(
        Array.isArray(liveRows) ? liveRows : [],
        user?.gender
      );
      setLiveClass(pickUpcomingLiveClass(visibleLive));
    } catch (err) {
      setError(err?.message || "Failed to load dashboard");
      setCommunities([]);
      setLiveClass(null);
    } finally {
      setLoading(false);
    }
  }, [enrolledCommunities, setEnrolledCommunities, user?.gender]);

  useEffect(() => {
    if (!token) {
      setCommunities([]);
      setLiveClass(null);
      setLoading(false);
      return;
    }
    reload();
  }, [token, reload]);

  return { communities, liveClass, loading, error, reload };
}
