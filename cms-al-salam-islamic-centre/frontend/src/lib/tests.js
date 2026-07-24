export function formatTestCreatedDate(date = new Date()) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getTestCreatedTime(test) {
  if (!test) return 0;
  if (test.created_at) {
    const ms = Date.parse(test.created_at);
    if (!Number.isNaN(ms)) return ms;
  }
  if (test.created) {
    const ms = Date.parse(test.created);
    if (!Number.isNaN(ms)) return ms;
  }
  const idMatch = String(test.id || '').match(/(\d{10,})$/);
  if (idMatch) return Number(idMatch[1]);
  return 0;
}

export function sortTestsByCreatedDesc(tests) {
  return [...tests].sort((a, b) => {
    const diff = getTestCreatedTime(b) - getTestCreatedTime(a);
    if (diff !== 0) return diff;
    return String(b.id || '').localeCompare(String(a.id || ''));
  });
}
