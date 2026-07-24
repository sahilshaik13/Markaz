import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "mas_dashboard_expanded_community";

export function useDashboardCommunityExpand(communityIds = []) {
  const [expandedCommunityId, setExpandedCommunityId] = useState(() => {
    if (typeof window === "undefined") return null;
    return sessionStorage.getItem(STORAGE_KEY);
  });

  useEffect(() => {
    if (!communityIds.length) return;
    setExpandedCommunityId((current) => {
      if (current && communityIds.includes(current)) return current;
      const stored =
        typeof window !== "undefined" ? sessionStorage.getItem(STORAGE_KEY) : null;
      if (stored && communityIds.includes(stored)) return stored;
      return null;
    });
  }, [communityIds]);

  const toggleCommunity = useCallback((id) => {
    setExpandedCommunityId((current) => {
      const next = current === id ? null : id;
      if (typeof window !== "undefined") {
        if (next) sessionStorage.setItem(STORAGE_KEY, next);
        else sessionStorage.removeItem(STORAGE_KEY);
      }
      return next;
    });
  }, []);

  return { expandedCommunityId, toggleCommunity };
}
