import { beforeEach, describe, expect, it, vi } from "vitest";
import { currentTheme, followTheme, switchTheme } from "./theme";

let device: EventTarget & { matches: boolean };
const setDevice = (dark: boolean) => {
  device.matches = dark;
  device.dispatchEvent(new Event("change"));
};

describe("theme", () => {
  beforeEach(() => {
    device = Object.assign(new EventTarget(), { matches: true });
    vi.spyOn(window, "matchMedia").mockImplementation(() => device as unknown as MediaQueryList);
    return followTheme();
  });

  it("starts with the device's setting, follows it, and saves nothing", () => {
    expect(currentTheme()).toBe("dark");
    setDevice(false);
    expect(currentTheme()).toBe("light");
    expect(localStorage).toHaveLength(0);
  });

  it("keeps the visitor's choice when the device changes", () => {
    switchTheme();
    expect(currentTheme()).toBe("light");
    expect(localStorage.getItem("ldp:theme")).toBe("light");
    setDevice(false);
    setDevice(true);
    expect(currentTheme()).toBe("light");
  });

  it("follows the device again once the choice is the same as the device's setting", () => {
    switchTheme();
    switchTheme();
    expect(currentTheme()).toBe("dark");
    expect(localStorage).toHaveLength(0);
    setDevice(false);
    expect(currentTheme()).toBe("light");
  });

  it("ignores a damaged choice", () => {
    localStorage.setItem("ldp:theme", "purple");
    setDevice(true);
    expect(currentTheme()).toBe("dark");
  });

  it("changes along with other tabs", () => {
    localStorage.setItem("ldp:theme", "light");
    window.dispatchEvent(new StorageEvent("storage", { key: "ldp:theme" }));
    expect(currentTheme()).toBe("light");
  });

  it("still switches when the browser refuses to save", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    switchTheme();
    expect(currentTheme()).toBe("light");
    vi.restoreAllMocks();
  });
});
