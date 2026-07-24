import React, { createContext, useContext, useEffect, useState } from 'react';

const ViewportContext = createContext({
  isMobile: false,
  isLaptop: false,
  width: 1024,
});

const MOBILE_MAX = 1023;
const LAPTOP_MAX = 1399;
const RESIZE_DEBOUNCE_MS = 120;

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

  const isMobile = width <= MOBILE_MAX;
  const isLaptop = !isMobile && width <= LAPTOP_MAX;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.viewport = isMobile ? 'mobile' : isLaptop ? 'laptop' : 'desktop';
    return () => {
      delete root.dataset.viewport;
    };
  }, [isMobile, isLaptop]);

  return (
    <ViewportContext.Provider value={{ isMobile, isLaptop, width }}>
      {children}
    </ViewportContext.Provider>
  );
};

export const useViewport = () => useContext(ViewportContext);
