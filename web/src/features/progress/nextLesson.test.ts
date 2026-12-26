import { describe, expect, it } from "vitest";
import { writeProgress } from "@/features/progress/progressStore";
import { lessonAfter, nextLesson } from "./nextLesson";

const files = [{ name: "Main.java", content: "" }];
const started = (updatedAt: string) => ({ files, done: false, version: 1, updatedAt });
const done = { files, done: true, version: 1, updatedAt: "2026-12-26T12:00:00Z" };
const available = new Set(["factory-method", "builder", "strategy"]);
/** Builder has only one example here, the others have three. */
const examplesOf = (slug: string) => {
  if (!available.has(slug)) return [];
  return (slug === "builder" ? [slug] : [slug, `${slug}/2`, `${slug}/3`]).map((id) => ({ id }));
};

describe("nextLesson", () => {
  it("suggests Strategy to someone new", () => {
    expect(nextLesson(examplesOf)).toMatchObject({ reason: "start", pattern: { slug: "strategy" }, id: "strategy", number: 1 });
  });

  it("returns to the unfinished lesson that was changed last", () => {
    writeProgress("builder", started("2026-12-24T10:00:00Z"));
    writeProgress("factory-method", started("2026-12-25T10:00:00Z"));
    expect(nextLesson(examplesOf)).toMatchObject({ reason: "continue", id: "factory-method" });
  });

  it("returns to an extra example too, if that was changed last", () => {
    writeProgress("builder", started("2026-12-24T10:00:00Z"));
    writeProgress("strategy", done);
    writeProgress("strategy/3", started("2026-12-25T10:00:00Z"));
    expect(nextLesson(examplesOf)).toMatchObject({ reason: "continue", pattern: { slug: "strategy" }, id: "strategy/3", number: 3 });
  });

  it("offers the first lesson of a new pattern before extra examples", () => {
    writeProgress("strategy", done);
    expect(nextLesson(examplesOf)).toMatchObject({ reason: "next", id: "factory-method", number: 1 });
  });

  it("doesn't treat someone as new who has only finished an extra example", () => {
    writeProgress("builder", done);
    writeProgress("factory-method", done);
    writeProgress("strategy/2", done);
    expect(nextLesson(examplesOf)).toMatchObject({ reason: "next", id: "strategy" });
  });

  it("ignores a lesson that was opened but never changed", () => {
    writeProgress("builder", { ...started("2026-12-25T10:00:00Z"), files: null });
    expect(nextLesson(examplesOf)).toMatchObject({ reason: "start", id: "strategy" });
  });

  it("offers the extra examples once every first lesson is done", () => {
    for (const slug of available) writeProgress(slug, done);
    writeProgress("factory-method/2", done);
    expect(nextLesson(examplesOf)).toMatchObject({ reason: "next", id: "factory-method/3", number: 3 });
  });

  it("has nothing left when every example is done", () => {
    for (const slug of available) for (const { id } of examplesOf(slug)) writeProgress(id, done);
    expect(nextLesson(examplesOf)).toBeUndefined();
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
