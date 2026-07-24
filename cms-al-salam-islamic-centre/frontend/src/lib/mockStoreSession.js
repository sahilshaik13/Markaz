const STORAGE_KEY = 'cms_mock_store_v1';

const PERSISTED_KEYS = [
  'communities',
  'courses',
  'chapters',
  'lessons',
  'tests',
  'test_questions',
  'students',
  'teachers',
  'invites',
  'live_classes',
  'submissions',
  'settings',
];

export function hydrateMockStore(store) {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return;
    for (const key of PERSISTED_KEYS) {
      if (saved[key] !== undefined) {
        store[key] = saved[key];
      }
    }
  } catch {
    sessionStorage.removeItem(STORAGE_KEY);
  }
}

export function persistMockStore(store) {
  try {
    const snapshot = {};
    for (const key of PERSISTED_KEYS) {
      snapshot[key] = store[key];
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch (err) {
    console.warn('[mockStoreSession] Failed to persist store:', err?.message || err);
  }
}
