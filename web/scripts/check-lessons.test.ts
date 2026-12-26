// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkLesson } from "./check-lessons.ts";

const TEXT = `export const version = 1;

## Problem
## Pattern idea
<Diagram alt="A diagram" />
## Your task
<Hints>
<Hint>

Look at the loop.

</Hint>
</Hints>

**Go further:** add one more.
## What changed
## When to use it, and when not to
`;
const main = (body: string) => `public class Main { public static void main(String[] args) { ${body} } }`;

let folder: string;

function write(path: string, content: string) {
  mkdirSync(join(folder, path, ".."), { recursive: true });
  writeFileSync(join(folder, path), content);
}

beforeEach(() => {
  folder = join(mkdtempSync(join(tmpdir(), "lesson-")), "sample");
  write("lesson.mdx", TEXT);
  write("diagram.svg", "<svg/>");
  write("diagram-dark.svg", "<svg/>");
  write("starter/Main.java", main('System.out.println("hi");'));
  write("solution/Main.java", main('System.out.println("hi");'));
  write("expected-output.txt", "hi\n");
});

afterEach(() => {
  rmSync(join(folder, ".."), { recursive: true });
});

// Starts real Java compilers, which are slow while the other tests run too.
vi.setConfig({ testTimeout: 20_000 });

describe("checkLesson", () => {
  it("accepts a complete lesson", async () => {
    expect(await checkLesson(folder)).toEqual([]);
  });

  it("names the lesson, file and compiler message when code does not compile", async () => {
    write("starter/Main.java", main('int x = "no";'));
    expect((await checkLesson(folder)).join()).toMatch(/sample\/starter.*Main\.java:1: error/s);
  });

  it("reports a program that fails while running", async () => {
    write("starter/Main.java", main('throw new IllegalStateException("boom");'));
    expect((await checkLesson(folder)).join()).toMatch(/sample\/starter.*boom/s);
  });

  it("shows expected and actual output when the solution prints something else", async () => {
    write("expected-output.txt", "bye\n");
    expect((await checkLesson(folder)).join()).toMatch(/sample\/solution.*bye.*hi/s);
  });

  it("reports each missing section", async () => {
    write("lesson.mdx", TEXT.replace("## Your task\n", ""));
    expect(await checkLesson(folder)).toEqual(['sample/lesson.mdx: missing or misplaced section "Your task"']);
  });

  it("reports a task without hints, or with more than two", async () => {
    const hint = "<Hint>\n\nLook at the loop.\n\n</Hint>\n";
    write("lesson.mdx", TEXT.replace(hint, ""));
    expect(await checkLesson(folder)).toEqual(["sample/lesson.mdx: the task needs one or two hints, but has 0"]);
    write("lesson.mdx", TEXT.replace(hint, hint.repeat(3)));
    expect(await checkLesson(folder)).toEqual(["sample/lesson.mdx: the task needs one or two hints, but has 3"]);
  });

  it("reports hints outside the task or after the extra challenge", async () => {
    const hints = TEXT.slice(TEXT.indexOf("<Hints>"), TEXT.indexOf("**Go"));
    for (const place of ["## What changed\n", "**Go further:** add one more.\n"]) {
      write("lesson.mdx", TEXT.replace(hints, "").replace(place, place + hints));
      expect(await checkLesson(folder)).toEqual(["sample/lesson.mdx: the task needs one or two hints, but has 0"]);
    }
  });

  it("reports sections in the wrong order", async () => {
    write("lesson.mdx", TEXT.replace("## Problem\n", "").concat("## Problem\n"));
    expect((await checkLesson(folder)).join()).toContain("section");
  });

  it("reports a missing version and a diagram without a description", async () => {
    write("lesson.mdx", TEXT.replace("export const version = 1;", "").replace(' alt="A diagram"', ""));
    expect((await checkLesson(folder)).join()).toMatch(/version.*description/s);
  });

  it("reports missing files", async () => {
    rmSync(join(folder, "diagram.svg"));
    rmSync(join(folder, "solution"), { recursive: true });
    const errors = (await checkLesson(folder)).join();
    expect(errors).toContain("sample/diagram.svg: file is missing");
    expect(errors).toContain("sample/solution: Main.java is missing");
  });

  it("checks an extra example against its own sections, without a diagram", async () => {
    rmSync(join(folder, "diagram.svg"));
    write("lesson.mdx", "export const version = 1;\n\n## Problem\n## How the pattern fits\n## Your task\n<Hint>\n</Hint>\n## What changed\n");
    expect(await checkLesson(folder, "sample/2")).toEqual([]);
    write("lesson.mdx", "export const version = 1;\n\n## Problem\n## Your task\n<Hint>\n</Hint>\n## What changed\n");
    expect(await checkLesson(folder, "sample/2")).toEqual([
      'sample/2/lesson.mdx: missing or misplaced section "How the pattern fits"',
    ]);
  });

  it("reports an extra example that hasn't been written", async () => {
    const errors = (await checkLesson(join(folder, "3"), "sample/3")).join();
    expect(errors).toContain("sample/3/lesson.mdx: file is missing");
    expect(errors).toContain("sample/3/starter: Main.java is missing");
  });

  it("reports files the run API would refuse", async () => {
    write("starter/helper.java", "class Helper { }");
    write("solution/Big.java", `class Big { /* ${"x".repeat(65_536)} */ }`);
    const errors = (await checkLesson(folder)).join();
    expect(errors).toContain('sample/starter/helper.java: the run API does not accept this file name');
    expect(errors).toContain("sample/solution: larger than 64 KB");
  });
});
