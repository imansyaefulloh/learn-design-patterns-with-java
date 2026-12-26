import { describe, expect, it } from "vitest";
import { neighbors, patterns } from "./patterns";

const all = new Set(patterns.map(({ slug }) => slug));

describe("neighbors", () => {
  it("follows the order of the catalog", () => {
    const { previous, next } = neighbors("observer", all);
    expect([previous?.slug, next?.slug]).toEqual(["strategy", "state"]);
  });

  it("stops at both ends", () => {
    expect(neighbors("factory-method", all).previous).toBeUndefined();
    expect(neighbors("visitor", all).next).toBeUndefined();
  });

  it("skips lessons that aren't written yet", () => {
    expect(neighbors("strategy", new Set(["strategy", "command"])).next?.slug).toBe("command");
  });
});
