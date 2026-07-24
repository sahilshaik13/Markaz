import React, { useEffect, useRef } from 'react';
import { CSSTransition, SwitchTransition } from 'react-transition-group';
import { Outlet, useLocation } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';

const FADE_MS = 220;

function useRouteKey() {
  const { pathname } = useLocation();
  return pathname;
}

function useScrollToTop(routeKey) {
  const prevKey = useRef(routeKey);

  useEffect(() => {
    if (prevKey.current === routeKey) return;
    prevKey.current = routeKey;

    const scrollRoot = document.querySelector('[data-scroll-root]');
    if (scrollRoot) {
      scrollRoot.scrollTo({ top: 0, left: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    }
  }, [routeKey]);
}

/** Smooth cross-fade between routes (shell content only). */
export const PageTransition = ({ children }) => {
  const reduceMotion = useReducedMotion();
  const routeKey = useRouteKey();
  const nodeRef = useRef(null);

  useScrollToTop(routeKey);

  if (reduceMotion) {
    return <div className="page-shell bg-[var(--surface)] min-h-full">{children}</div>;
  }

  return (
    <div className="page-transition-viewport">
      <SwitchTransition mode="out-in">
        <CSSTransition
          key={routeKey}
          nodeRef={nodeRef}
          appear
          timeout={FADE_MS}
          classNames="page-fade"
          unmountOnExit
        >
          <div ref={nodeRef} className="page-shell bg-[var(--surface)] min-h-full">
            {children}
          </div>
        </CSSTransition>
      </SwitchTransition>
    </div>
  );
};

/** @deprecated */
export function AppLayoutTransition({ children }) {
  return children;
}

/** @deprecated */
export function AuthTransitionLayout() {
  return <Outlet />;
}

/** Staggered card reveal inside a page. */
export const FadeIn = ({ children, delay = 0, y = 8, className = '' }) => (
  <div
    className={`fade-in-up ${className}`.trim()}
    style={{
      '--fade-delay': `${delay}s`,
      '--fade-y': `${y}px`,
    }}
  >
    {children}
  </div>
);
