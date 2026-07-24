import React from 'react';
import { LOGIN_ASSETS } from '@/lib/assets';

export function LoginLogo({ className = '' }) {
  return (
    <img
      src={LOGIN_ASSETS.logo}
      alt="Markaz Al Salam Academy"
      className={`h-auto w-full max-w-[320px] object-contain object-left ${className}`}
      decoding="async"
    />
  );
}
