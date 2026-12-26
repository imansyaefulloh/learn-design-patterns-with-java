import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { crossFade } from "./crossFade";

export type Theme = "light" | "dark";

/** Only there while the visitor wants dark instead of light. */
const KEY = "ldp:theme";
const listeners = new Set<() => void>();

/** The page itself knows its theme, because public/theme.js sets it before React starts. */
export const currentTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  listeners.forEach((notify) => notify());
}

/** Light, unless the visitor chose dark. */
function readChoice(): Theme {
  try {
    return localStorage.getItem(KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

/** Keeps up with other tabs. Returns a function that stops it. */
export function followTheme(): () => void {
  const update = () => apply(readChoice());
  window.addEventListener("storage", update);
  update();
  return () => window.removeEventListener("storage", update);
}

export function switchTheme(): void {
  const next = currentTheme() === "dark" ? "light" : "dark";
  try {
    if (next === "light") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // It still changes, but only until the page is reloaded.
  }
  crossFade(() => flushSync(() => apply(next)));
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export const useTheme = (): Theme => useSyncExternalStore(subscribe, currentTheme);
