import React from 'react';
import { ResponsiveContainer } from 'recharts';

/** Recharts needs a container with explicit dimensions; flex-only parents often report -1. */
export function ChartContainer({ height = 250, className = '', children }) {
  return (
    <div
      className={`w-full min-w-0 overflow-hidden ${className}`.trim()}
      style={{ width: '100%', height, minWidth: 0, minHeight: height }}
    >
      <ResponsiveContainer width="100%" height={height} minWidth={0} minHeight={height}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}
