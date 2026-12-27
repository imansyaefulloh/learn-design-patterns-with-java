import { describe, expect, it } from "vitest";
import { mainButton } from "./mainButton";

const sources = import.meta.glob<string>("../**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true });

describe("mainButton", () => {
  it("is the only place that styles an amber button", () => {
    // An answer or a step may be amber while it's chosen. That isn't a button of its own.
    const styled = Object.entries(sources).filter(([file, source]) => !/\.test\.|mainButton/.test(file) && /(?<!:)bg-amber[^"`]*text-ink/.test(source));
    expect(styled.map(([file]) => file)).toEqual([]);
  });

  it("has the same colors in every size", () => {
    for (const size of ["large", "medium", "small", "bar", "tiny"] as const) expect(mainButton({ size })).toMatch(/bg-amber .*text-ink .*hover:bg-white/);
  });

  it("takes a class for its place on the page", () => {
    expect(mainButton({ className: "mt-8" })).toContain("mt-8");
  });
});
