import { configure } from "@testing-library/dom";
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";

// Script tests run in Node, where none of this exists.
const inBrowser = typeof window !== "undefined";

if (inBrowser) {
  Element.prototype.scrollIntoView = () => {}; // Missing in jsdom.
  Element.prototype.scrollTo = () => {}; // Missing in jsdom.
  Element.prototype.animate = () => ({}) as Animation; // Missing in jsdom.
  // Missing in jsdom. Nothing is ever on screen.
  window.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
  window.scrollTo = () => {}; // Not implemented in jsdom.
  // Always the narrow layout: the resizable panes need real sizes, which jsdom doesn't have.
  window.matchMedia = (query) =>
    Object.assign(new EventTarget(), {
      matches: false,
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

// The first test of a file also loads the code it needs, which takes over a second on a busy machine.
configure({ asyncUtilTimeout: 4000 });
