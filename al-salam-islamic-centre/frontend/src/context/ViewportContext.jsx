import React, { createContext, useContext, useEffect } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";

const ViewportContext = createContext({ isMobile: true });

export function ViewportProvider({ children }) {
  const isMobile = useIsMobile();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("viewport-mobile", "viewport-desktop");
    root.classList.add(isMobile ? "viewport-mobile" : "viewport-desktop");
    return () => {
      root.classList.remove("viewport-mobile", "viewport-desktop");
    };
  }, [isMobile]);

  return (
    <ViewportContext.Provider value={{ isMobile }}>
      {children}
    </ViewportContext.Provider>
  );
}

export function useViewport() {
  return useContext(ViewportContext);
}
