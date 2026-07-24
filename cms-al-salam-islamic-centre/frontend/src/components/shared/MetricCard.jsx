import React from 'react';

function isPinkAccent(accent) {
  const value = String(accent || '');
  return value.includes('brand-pink') || value.toUpperCase() === '#E63B6A';
}

export function MetricCard({ icon: Icon, value, label, accent, tint, highlight = false }) {
  const background = isPinkAccent(accent) ? 'var(--metric-pink-tint)' : tint;

  return (
    <div
      className={`rounded-xl p-4 flex flex-col gap-2 ${highlight ? 'shadow-sm' : ''}`}
      style={{
        background,
        border: `2px solid ${accent}`,
      }}
    >      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center"
        style={{ background: `${accent}22`, color: accent }}
      >
        <Icon size={18} />
      </div>
      <div className="text-2xl font-bold" style={{ color: accent }}>
        {value}
      </div>
      <div className="text-xs text-[var(--ink-muted)] font-medium">{label}</div>
    </div>
  );
}
