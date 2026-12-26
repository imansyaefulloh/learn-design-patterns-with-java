import { beforeEach, describe, expect, it, vi } from "vitest";
import { currentTheme, followTheme, switchTheme } from "./theme";

const inOtherTab = (choice: string | null) => {
  if (choice) localStorage.setItem("ldp:theme", choice);
  else localStorage.removeItem("ldp:theme");
  window.dispatchEvent(new StorageEvent("storage", { key: "ldp:theme" }));
};

describe("theme", () => {
  beforeEach(() => followTheme());

  it("starts light, even when the device is dark, and saves nothing", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((media) => Object.assign(new EventTarget(), { matches: true, media }) as MediaQueryList);
    const stop = followTheme();
    expect(currentTheme()).toBe("light");
    expect(localStorage).toHaveLength(0);
    stop();
    vi.restoreAllMocks();
  });

  it("starts dark for visitors who chose that", () => {
    localStorage.setItem("ldp:theme", "dark");
    followTheme()();
    expect(currentTheme()).toBe("dark");
  });

  it("saves a choice only while it differs from the default", () => {
    switchTheme();
    expect(currentTheme()).toBe("dark");
    expect(localStorage.getItem("ldp:theme")).toBe("dark");
    switchTheme();
    expect(currentTheme()).toBe("light");
    expect(localStorage).toHaveLength(0);
  });

  it("ignores a damaged choice", () => {
    inOtherTab("purple");
    expect(currentTheme()).toBe("light");
  });

  it("changes along with other tabs", () => {
    inOtherTab("dark");
    expect(currentTheme()).toBe("dark");
    inOtherTab(null);
    expect(currentTheme()).toBe("light");
  });

  it("still switches when the browser refuses to save", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    switchTheme();
    expect(currentTheme()).toBe("dark");
    vi.restoreAllMocks();
  });
});
