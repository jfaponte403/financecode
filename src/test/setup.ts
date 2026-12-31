import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom has no text measurement; stub it so Recharts renders axis tick labels in tests.
if (typeof SVGElement !== 'undefined') {
  Object.defineProperty(SVGElement.prototype, 'getComputedTextLength', {
    configurable: true,
    value: () => 60,
  });
  Object.defineProperty(SVGElement.prototype, 'getBBox', {
    configurable: true,
    value: () => ({ x: 0, y: 0, width: 60, height: 16 }),
  });
}

afterEach(() => {
  cleanup();
});
