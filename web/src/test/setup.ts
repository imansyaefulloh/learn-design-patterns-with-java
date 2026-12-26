import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

// Script tests run in Node, where none of this exists.
const inBrowser = typeof window !== "undefined";

if (inBrowser) {
  // Missing from jsdom, but needed by the resizable panes.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  window.matchMedia = (query) =>
    Object.assign(new EventTarget(), {
      matches: true,
      media: query,
      onchange: null,
      addListener() {},
      removeListener() {},
    });
}

beforeEach(() => {
  if (inBrowser) localStorage.clear();
});

afterEach(() => {
  if (inBrowser) cleanup();
});
