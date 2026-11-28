const prefix = 'choufmenu:';

export function readMockCollection(key, seed) {
  const stored = window.localStorage.getItem(`${prefix}${key}`);
  return stored === null ? seed : JSON.parse(stored);
}

export function writeMockCollection(key, items) {
  window.localStorage.setItem(`${prefix}${key}`, JSON.stringify(items));
}
