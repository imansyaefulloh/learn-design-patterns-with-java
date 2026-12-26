import { afterEach, describe, expect, it, vi } from "vitest";
import { isDone, readProgress, writeProgress, type Progress } from "./progressStore";

const progress: Progress = {
  files: [{ name: "Main.java", content: "// mine" }],
  done: true,
  version: 2,
  updatedAt: "2026-12-26T00:00:00.000Z",
};

afterEach(() => vi.restoreAllMocks());

describe("progressStore", () => {
  it("returns what was saved for that lesson only", () => {
    expect(writeProgress("strategy", progress)).toBe(true);
    expect(readProgress("strategy")).toEqual(progress);
    expect(readProgress("observer")).toBeUndefined();
    expect(localStorage.getItem("ldp:v1:strategy")).not.toBeNull();
  });

  it("keeps the done mark of a lesson whose code was never edited", () => {
    writeProgress("strategy", { ...progress, files: null });
    expect(readProgress("strategy")?.files).toBeNull();
    expect(isDone("strategy")).toBe(true);
  });

  it.each([
    "not json",
    "null",
    "[]",
    "{}",
    JSON.stringify({ ...progress, files: "x" }),
    JSON.stringify({ ...progress, files: [] }),
    JSON.stringify({ ...progress, files: [{ name: "Main.java" }] }),
    JSON.stringify({ ...progress, files: [{ name: "Order.java", content: "" }] }),
    JSON.stringify({ ...progress, version: "2" }),
  ])("ignores damaged data: %s", (saved) => {
    localStorage.setItem("ldp:v1:strategy", saved);
    expect(readProgress("strategy")).toBeUndefined();
    expect(isDone("strategy")).toBe(false);
  });

  it("reports full storage instead of crashing", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect(writeProgress("strategy", progress)).toBe(false);
  });

  it("treats blocked storage as empty", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    expect(readProgress("strategy")).toBeUndefined();
  });
});
