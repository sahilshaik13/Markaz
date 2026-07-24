import React from 'react';
import { useViewport } from '@/contexts/ViewportContext';
import { DesktopShell } from '@/components/desktop/layout/DesktopShell';
import { MobileShell } from '@/components/mobile/layout/MobileShell';

/** Single shell branch — dual Outlet mount would duplicate every route.
 *  ViewportContext debounces resize so mid-click remounts are rare. */
export const AdaptiveShell = () => {
  const { isMobile } = useViewport();
  return isMobile ? <MobileShell /> : <DesktopShell />;
};
