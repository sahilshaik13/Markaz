import React, { useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * PageTransition — animates every routed screen on mount.
 *
 * Direction calculated synchronously during render (using a ref-based
 * history stack) so the correct animation class is applied on first paint.
 * The history mutation is committed in useEffect (after paint) to keep
 * the render pure for React's reconciliation.
 */
export default function PageTransition({ children }) {
  const location = useLocation();
  const historyRef = useRef([]);
  const stack = historyRef.current;
  const current = location.pathname;
  const lastIdx = stack.lastIndexOf(current);
  const isBack = lastIdx >= 0 && lastIdx < stack.length - 1;
  const direction = isBack ? "back" : "forward";

  useEffect(() => {
    if (isBack) {
      historyRef.current = stack.slice(0, lastIdx + 1);
    } else if (lastIdx === -1) {
      historyRef.current = [...stack, current];
    }
    // If lastIdx === stack.length - 1 (same path), do nothing.
  }, [current, isBack, lastIdx, stack]);

  return (
    <div
      key={current}
      data-direction={direction}
      className="page-transition"
    >
      {children}
    </div>
  );
}
