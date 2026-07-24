export function isFormDirty(current, baseline) {
  if (baseline == null) return false;
  return JSON.stringify(current) !== JSON.stringify(baseline);
}
