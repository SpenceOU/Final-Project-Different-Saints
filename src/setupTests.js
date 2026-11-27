import '@testing-library/jest-dom';
import { vi, beforeEach } from 'vitest';

// jsdom doesn't implement scrolling, so ScrollToTop gets a stub
window.scrollTo = vi.fn();

// Tests should never call real APIs. Every fetch returns fake exchange rates.
beforeEach(() => {
  // Every test starts logged out with empty storage
  localStorage.clear();
  sessionStorage.clear();
  globalThis.fetch = vi.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ rates: { CAD: 1.4, EUR: 0.9, GBP: 0.8 } })
    })
  );
});
