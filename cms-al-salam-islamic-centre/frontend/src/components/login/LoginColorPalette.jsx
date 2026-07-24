import React from 'react';
import { LOGIN_ASSETS } from '@/lib/assets';

/** Original vertical colour-palette strip on the login left edge. */
export function LoginColorPalette() {
  return (
    <div
      className="hidden lg:block absolute inset-y-0 left-0 z-0 w-[120px] xl:w-[140px] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <img
        src={LOGIN_ASSETS.colourPalette}
        alt=""
        className="h-full w-full object-cover object-left"
        decoding="async"
      />
    </div>
  );
}
