import React from 'react';
import { useViewport } from '@/contexts/ViewportContext';

/** Helper hook: returns "desktop" or "mobile" and a chooser fn for switching JSX */
export const useAdaptive = () => {
  const { isMobile } = useViewport();
  return {
    isMobile,
    pick: (desktopNode, mobileNode) => (isMobile ? mobileNode : desktopNode),
  };
};

/** Component-level switch wrapper */
export const Adaptive = ({ desktop, mobile }) => {
  const { isMobile } = useViewport();
  return isMobile ? mobile : desktop;
};
