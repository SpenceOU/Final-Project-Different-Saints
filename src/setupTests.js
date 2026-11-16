import '@testing-library/jest-dom';
import { vi, beforeEach } from 'vitest';

// Tests should never call real APIs. Every fetch returns fake exchange rates.
beforeEach(() => {
  globalThis.fetch = vi.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ rates: { CAD: 1.4, EUR: 0.9, GBP: 0.8 } })
    })
  );
});
