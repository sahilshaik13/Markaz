import React, { useMemo } from "react";
import { LayoutGroup, motion } from "framer-motion";
import DashboardCommunityCard from "@/components/DashboardCommunityCard";

/** Duration ease — springs overshoot and read as jolts against CSS grid. */
const layoutTransition = {
  layout: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
};

/**
 * Grid track auto-sizing was the jolt: changing columns (2→3) + auto rows
 * snaps boxes natively, so FLIP never gets a clean start/end. Keep the
 * column template identical collapsed/expanded; only cell placement changes
 * (via CSS at xl+). Each card shell uses `layout` for transform FLIP.
 */
export default function DashboardCommunitiesGrid({
  communities = [],
  expandedCommunityId,
  onToggle,
  variant = "desktop",
}) {
  const isMobile = variant === "mobile";
  const others = useMemo(
    () => communities.filter((c) => c.id !== expandedCommunityId),
    [communities, expandedCommunityId]
  );
  const othersCount = Math.max(others.length, 1);
  const isExpandedMode = Boolean(expandedCommunityId);

  if (!communities.length) {
    return null;
  }

  const gridClass = [
    "dashboard-communities-grid",
    isMobile ? "is-mobile grid grid-cols-2 gap-3 items-start" : "grid grid-cols-2 xl:grid-cols-3 gap-5 items-start",
    isExpandedMode ? "is-expanded" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <LayoutGroup id={`dashboard-communities-${variant}`}>
      <div
        className={gridClass}
        style={
          isExpandedMode
            ? { ["--dash-others"]: String(othersCount) }
            : undefined
        }
      >
        {communities.map((c, index) => {
          const isExpanded = c.id === expandedCommunityId;
          const otherIndex = others.findIndex((o) => o.id === c.id);
          const sideRow = otherIndex >= 0 ? otherIndex + 1 : index + 1;

          let shellClass = "dashboard-community-shell min-w-0";
          if (isMobile && isExpandedMode && isExpanded) {
            shellClass += " col-span-2";
          } else if (!isMobile && isExpandedMode) {
            shellClass += isExpanded
              ? " dashboard-community-shell--expanded max-xl:col-span-2"
              : " dashboard-community-shell--side";
          }

          return (
            <motion.div
              key={c.id}
              layout
              className={shellClass}
              style={
                !isMobile && isExpandedMode && !isExpanded
                  ? { ["--dash-side-row"]: String(sideRow) }
                  : isMobile
                    ? { order: isExpandedMode && isExpanded ? -1 : index }
                    : undefined
              }
              transition={layoutTransition}
            >
              <DashboardCommunityCard
                community={c}
                expanded={isExpanded}
                onToggle={() => onToggle(c.id)}
                variant={variant}
              />
            </motion.div>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
