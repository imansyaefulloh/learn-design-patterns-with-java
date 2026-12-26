import { useSyncExternalStore } from "react";

/** Colors of code, independent of the page's light or dark mode. Their values are in index.css. */
export const schemes = [
  { id: "midnight", name: "Midnight" },
  { id: "gruvbox", name: "Gruvbox" },
  { id: "monokai", name: "Monokai" },
  { id: "dracula", name: "Dracula" },
] as const;

export type Scheme = (typeof schemes)[number]["id"];

const DEFAULT: Scheme = "midnight";
const KEY = "ldp:code-scheme";
const listeners = new Set<() => void>();

const toScheme = (value: string | null | undefined): Scheme => schemes.find(({ id }) => id === value)?.id ?? DEFAULT;

/** The page itself knows its scheme, because public/theme.js sets it before React starts. */
export const currentScheme = (): Scheme => toScheme(document.documentElement.dataset.code);

function apply(scheme: Scheme) {
  document.documentElement.dataset.code = scheme;
  listeners.forEach((notify) => notify());
}

/** Keeps up with other tabs. Returns a function that stops it. */
export function followScheme(): () => void {
  const update = () => {
    try {
      apply(toScheme(localStorage.getItem(KEY)));
    } catch {
      apply(DEFAULT);
    }
  };
  window.addEventListener("storage", update);
  update();
  return () => window.removeEventListener("storage", update);
}

export function chooseScheme(value: string): void {
  const scheme = toScheme(value);
  try {
    if (scheme === DEFAULT) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, scheme);
  } catch {
    // It still changes, but only until the page is reloaded.
  }
  apply(scheme);
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export const useScheme = (): Scheme => useSyncExternalStore(subscribe, currentScheme);
