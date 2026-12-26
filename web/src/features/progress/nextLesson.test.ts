import { describe, expect, it } from "vitest";
import { writeProgress } from "@/features/progress/progressStore";
import { lessonAfter, nextLesson } from "./nextLesson";

const files = [{ name: "Main.java", content: "" }];
const started = (updatedAt: string) => ({ files, done: false, version: 1, updatedAt });
const done = { files, done: true, version: 1, updatedAt: "2026-12-26T12:00:00Z" };
const available = new Set(["factory-method", "builder", "strategy"]);

describe("nextLesson", () => {
  it("suggests Strategy to someone new", () => {
    expect(nextLesson(available)).toMatchObject({ reason: "start", pattern: { slug: "strategy" } });
  });

  it("returns to the unfinished lesson that was changed last", () => {
    writeProgress("builder", started("2026-12-24T10:00:00Z"));
    writeProgress("factory-method", started("2026-12-25T10:00:00Z"));
    expect(nextLesson(available)).toMatchObject({ reason: "continue", pattern: { slug: "factory-method" } });
  });

  it("doesn't return to finished lessons", () => {
    writeProgress("strategy", done);
    expect(nextLesson(available)).toMatchObject({ reason: "next", pattern: { slug: "factory-method" } });
  });

  it("ignores a lesson that was opened but never changed", () => {
    writeProgress("builder", { ...started("2026-12-25T10:00:00Z"), files: null });
    expect(nextLesson(available)).toMatchObject({ reason: "start", pattern: { slug: "strategy" } });
  });

  it("has nothing left when every lesson is done", () => {
    for (const slug of available) writeProgress(slug, done);
    expect(nextLesson(available)).toBeUndefined();
  });
});

describe("lessonAfter", () => {
  it("offers the next unfinished lesson in the catalog's order", () => {
    writeProgress("builder", done);
    expect(lessonAfter("factory-method", available)?.slug).toBe("strategy");
  });

  it("starts again from the top after the last lesson", () => {
    expect(lessonAfter("strategy", available)?.slug).toBe("factory-method");
  });

  it("has nothing to offer when every other lesson is done", () => {
    writeProgress("builder", done);
    writeProgress("factory-method", done);
    expect(lessonAfter("strategy", available)).toBeUndefined();
  });
});
