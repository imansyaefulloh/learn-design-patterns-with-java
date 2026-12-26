import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { crossFade } from "./crossFade";

export type Theme = "light" | "dark";

/** Only there while the visitor wants something else than their device. */
const KEY = "ldp:theme";
const listeners = new Set<() => void>();

const deviceTheme = (): Theme => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

/** The page itself knows its theme, because public/theme.js sets it before React starts. */
export const currentTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  listeners.forEach((notify) => notify());
}

function readChoice(): Theme | undefined {
  try {
    const choice = localStorage.getItem(KEY);
    return choice === "light" || choice === "dark" ? choice : undefined;
  } catch {
    return undefined;
  }
}

/** Keeps up with the device and with other tabs. Returns a function that stops it. */
export function followTheme(): () => void {
  const update = () => apply(readChoice() ?? deviceTheme());
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", update);
  window.addEventListener("storage", update);
  update();
  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener("storage", update);
  };
}

export function switchTheme(): void {
  const next = currentTheme() === "dark" ? "light" : "dark";
  try {
    if (next === deviceTheme()) localStorage.removeItem(KEY);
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
