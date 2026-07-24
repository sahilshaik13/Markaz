import React from 'react';
import { colorFor, pillFor } from '@/lib/colors';

/** Status pill — color-coded by status string */
export const StatusPill = ({ status, dot = false, className = '', testid }) => (
  <span data-testid={testid} className={`pill ${pillFor(status)} ${className}`}>
    {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
    {status}
  </span>
);

/** Category pill — color-coded by community/course color key */
export const CategoryPill = ({ label, color = 'green', icon = null, className = '' }) => {
  const c = colorFor(color);
  return (
    <span className={`pill ${c.tint} ${c.text} ${className}`}>
      {icon}
      {label}
    </span>
  );
};

export const Avatar = ({ initials, color = 'pink', size = 40, className = '' }) => {
  const c = colorFor(color);
  return (
    <div
      className={`rounded-full flex items-center justify-center font-bold ${c.bg} ${c.text} ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.32 }}
    >
      {initials}
    </div>
  );
};

export const ProgressBar = ({ value = 0, color = 'green' }) => {
  const c = colorFor(color);
  return (
    <div className="w-full bg-[var(--surface-container)] rounded-full h-1.5 overflow-hidden">
      <div className="h-1.5 rounded-full transition-all" style={{ width: `${value}%`, background: c.accent }} />
    </div>
  );
};
