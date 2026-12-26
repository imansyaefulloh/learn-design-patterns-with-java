import { flushSync } from "react-dom";

type Drawing = HTMLElement | SVGElement;

const NAME = "view-transition-name";
let running: ViewTransition | undefined;

/**
 * Applies a change to the page, fading from the old picture to the new one where the browser can do that.
 * When both have the shared element, it moves from its old place to its new one.
 */
export function crossFade(change: () => void, findShared: () => Drawing | null = () => null): void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("startViewTransition" in document)) {
    change();
    return;
  }
  // A name must be unique on the page, so only one element has it at any time.
  let named: Drawing | null = null;
  const name = (next: Drawing | null) => {
    named?.style.removeProperty(NAME);
    next?.style.setProperty(NAME, "shared-drawing");
    named = next;
  };
  name(findShared());
  const transition = document.startViewTransition(() => {
    change();
    name(findShared());
  });
  // The browser skips the animation when another one starts or the tab is hidden. The change still happens.
  transition.ready.catch(() => {});
  void transition.finished.catch(() => {}).then(() => name(null));
}

/**
 * Applies a change within a page. index.css names the parts that move for this kind of change,
 * and only while it runs, so they don't move by themselves on the way to another page.
 */
export function animateChange(kind: "sort" | "deal", change: () => void): void {
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("startViewTransition" in document)) {
    change();
    return;
  }
  root.dataset.change = kind;
  const transition = document.startViewTransition(() => flushSync(change));
  transition.ready.catch(() => {});
  running = transition;
  void transition.finished.catch(() => {}).then(() => {
    // A newer change may still need the names.
    if (running === transition) delete root.dataset.change;
  });
}
