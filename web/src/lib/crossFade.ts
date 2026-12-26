/** Applies a change to the page, fading from the old picture to the new one where the browser can do that. */
export function crossFade(change: () => void): void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("startViewTransition" in document)) {
    change();
    return;
  }
  const transition = document.startViewTransition(change);
  // The browser skips the animation when another one starts or the tab is hidden. The change still happens.
  transition.ready.catch(() => {});
}
