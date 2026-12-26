import { describe, expect, it } from "vitest";
import { availableSlugs, examplesOf, loadLesson, sortFiles } from "./lessons";
import { findPattern, patterns } from "./patterns";

describe("patterns", () => {
  it("lists all 22 patterns in the three categories", () => {
    const count = (category: string) => patterns.filter((p) => p.category === category).length;
    expect([count("creational"), count("structural"), count("behavioral")]).toEqual([5, 7, 10]);
    expect(new Set(patterns.map((p) => p.slug)).size).toBe(22);
  });

  it("gives every pattern a title and a one-line summary", () => {
    for (const pattern of patterns) {
      expect(pattern.title).not.toBe("");
      expect(pattern.summary.length).toBeGreaterThan(20);
      expect(pattern.summary.length).toBeLessThan(110);
    }
  });

  it("finds a pattern by its address and nothing for an unknown one", () => {
    expect(findPattern("strategy")?.title).toBe("Strategy");
    expect(findPattern("constructor")).toBeUndefined();
  });
});

describe("lessons", () => {
  it("only offers lessons for known patterns", () => {
    for (const slug of availableSlugs) expect(findPattern(slug)).toBeDefined();
  });

  it.each([...availableSlugs])("loads the complete %s lesson", async (slug) => {
    const lesson = await loadLesson(slug);
    expect(Number.isInteger(lesson.version) && lesson.version > 0).toBe(true);
    expect(lesson.diagramUrl).toContain("svg");
    expect(lesson.starter[0]?.name).toBe("Main.java");
    expect(lesson.solution[0]?.name).toBe("Main.java");
    expect(lesson.starter.every((file) => file.content.length > 0)).toBe(true);
    expect(lesson.expectedOutput).not.toBe("");
  });

  it("offers three examples for every pattern, the first at the pattern's own address", () => {
    for (const { slug } of patterns) {
      const examples = examplesOf(slug);
      expect(examples.map(({ id }) => id)).toEqual([slug, `${slug}/2`, `${slug}/3`]);
      expect(new Set(examples.map(({ title }) => title)).size).toBe(3);
    }
  });

  it.each(patterns.flatMap(({ slug }) => examplesOf(slug).slice(1).map(({ id }) => id)))("loads the extra example %s", async (id) => {
    const lesson = await loadLesson(id);
    expect(lesson).toMatchObject({ id, slug: id.split("/")[0] });
    expect(lesson.diagramUrl).toBeUndefined();
    expect(lesson.expectedOutput).not.toBe("");
    expect(lesson.starter[0]?.name).toBe("Main.java");
    expect(lesson.solution[0]?.name).toBe("Main.java");
  });

  it("has no examples for an unknown pattern", () => {
    expect(examplesOf("constructor")).toEqual([]);
  });

  it("rejects a lesson that has not been written", async () => {
    await expect(loadLesson("not-written")).rejects.toThrow("not-written");
  });

  it("puts Main.java first and the rest in alphabetical order", () => {
    const files = ["Zebra.java", "Main.java", "Apple.java"].map((name) => ({ name, content: "" }));
    expect(sortFiles(files).map((f) => f.name)).toEqual(["Main.java", "Apple.java", "Zebra.java"]);
  });
});
