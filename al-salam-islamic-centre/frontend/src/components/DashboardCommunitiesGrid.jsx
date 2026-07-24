import React, { useMemo } from "react";
import { LayoutGroup, motion } from "framer-motion";
import DashboardCommunityCard from "@/components/DashboardCommunityCard";

const layoutTransition = {
  type: "spring",
  stiffness: 300,
  damping: 32,
  mass: 0.9,
};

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

  return (
    <LayoutGroup id={`dashboard-communities-${variant}`}>
      <div
        className={
          isMobile
            ? "grid grid-cols-2 gap-3 items-start"
            : isExpandedMode
              ? "grid grid-cols-3 gap-5 items-start"
              : "grid grid-cols-2 xl:grid-cols-3 gap-5 items-start"
        }
      >
        {communities.map((c, index) => {
          const isExpanded = c.id === expandedCommunityId;
          const otherIndex = others.findIndex((o) => o.id === c.id);

          let placement = {};
          let shellClass = "";

          if (isMobile) {
            if (isExpandedMode && isExpanded) {
              shellClass = "col-span-2";
              placement = { order: -1 };
            } else {
              placement = { order: index };
            }
          } else if (isExpandedMode) {
            if (isExpanded) {
              placement = {
                gridColumn: "1 / span 2",
                gridRow: `1 / span ${othersCount}`,
              };
            } else {
              placement = {
                gridColumn: 3,
                gridRow: otherIndex + 1,
              };
            }
          }

          return (
            <motion.div
              key={c.id}
              layout="position"
              className={shellClass || undefined}
              style={placement}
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
