import React, { createContext, useContext, useEffect, useState } from 'react';

const ViewportContext = createContext({
  isMobile: false,
  isLaptop: false,
  isDesktop: false,
  isWide: false,
  tier: 'desktop',
  width: 1024,
});

const MOBILE_MAX = 1023;
const LAPTOP_MAX = 1399;
const DESKTOP_MAX = 1599;
const RESIZE_DEBOUNCE_MS = 120;

function getTier(width) {
  if (width <= MOBILE_MAX) return 'mobile';
  if (width <= LAPTOP_MAX) return 'laptop';
  if (width <= DESKTOP_MAX) return 'desktop';
  return 'wide';
}

export const ViewportProvider = ({ children }) => {
  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);

  useEffect(() => {
    let timer = null;
    const onResize = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        setWidth(window.innerWidth);
        timer = null;
      }, RESIZE_DEBOUNCE_MS);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      if (timer) clearTimeout(timer);
    };
  }, []);

  const tier = getTier(width);
  const isMobile = tier === 'mobile';
  const isLaptop = tier === 'laptop';
  const isDesktop = tier === 'desktop';
  const isWide = tier === 'wide';

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.viewport = tier;
    return () => {
      delete root.dataset.viewport;
    };
  }, [tier]);

  return (
    <ViewportContext.Provider value={{ isMobile, isLaptop, isDesktop, isWide, tier, width }}>
      {children}
    </ViewportContext.Provider>
  );
};

export const useViewport = () => useContext(ViewportContext);
