import React from 'react';
import { LazyMotion, domAnimation } from 'framer-motion';

/** Loads only the DOM animation feature pack (~60% smaller than full framer-motion). */
export function MotionProvider({ children }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  );
}
