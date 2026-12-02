import '@testing-library/jest-dom/vitest';

// jsdom lacks ResizeObserver; the floor only needs it to measure its aspect.
class RO {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as unknown as { ResizeObserver: typeof RO }).ResizeObserver ??= RO;
Element.prototype.scrollIntoView ??= function () {};
