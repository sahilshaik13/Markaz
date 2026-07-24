import React, { createContext, useContext, useEffect, useState } from "react";
import { getViewportTier } from "@/constants/breakpoints";

const ViewportContext = createContext({
  isMobile: true,
  isLaptop: false,
  isDesktop: false,
  isWide: false,
  tier: "mobile",
  width: 375,
});

const RESIZE_DEBOUNCE_MS = 120;

export function ViewportProvider({ children }) {
  const [width, setWidth] = useState(() =>
    typeof window === "undefined" ? 1024 : window.innerWidth
  );

  useEffect(() => {
    let timer = null;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setWidth(window.innerWidth), RESIZE_DEBOUNCE_MS);
    };
    window.addEventListener("resize", onResize);
    setWidth(window.innerWidth);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const tier = getViewportTier(width);
  const isMobile = tier === "mobile";
  const isLaptop = tier === "laptop";
  const isDesktop = tier === "desktop";
  const isWide = tier === "wide";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("viewport-mobile", "viewport-desktop");
    root.classList.add(isMobile ? "viewport-mobile" : "viewport-desktop");
    root.dataset.viewport = tier;
    return () => {
      root.classList.remove("viewport-mobile", "viewport-desktop");
      delete root.dataset.viewport;
    };
  }, [isMobile, tier]);

  return (
    <ViewportContext.Provider value={{ isMobile, isLaptop, isDesktop, isWide, tier, width }}>
      {children}
    </ViewportContext.Provider>
  );
}

export function useViewport() {
  return useContext(ViewportContext);
}
