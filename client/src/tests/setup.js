import '@testing-library/jest-dom';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

// Node 26 JSDOM exposes undefined localStorage unless --localstorage-file is passed.
if (typeof window.localStorage === 'undefined' || typeof window.localStorage?.getItem !== 'function') {
  const memoryStorage = createMemoryStorage();
  Object.defineProperty(window, 'localStorage', { value: memoryStorage, configurable: true });
  Object.defineProperty(globalThis, 'localStorage', { value: memoryStorage, configurable: true });
}

if (typeof window.sessionStorage === 'undefined' || typeof window.sessionStorage?.getItem !== 'function') {
  const memorySession = createMemoryStorage();
  Object.defineProperty(window, 'sessionStorage', { value: memorySession, configurable: true });
  Object.defineProperty(globalThis, 'sessionStorage', { value: memorySession, configurable: true });
}

if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

if (!globalThis.ResizeObserver) {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}
