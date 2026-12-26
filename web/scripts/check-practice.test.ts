// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { checkCoverage, checkQuestion, checkText, type Question } from "./check-practice.ts";

const question: Question = {
  id: "parking",
  change: "New fees are coming.",
  answer: "strategy",
  choices: ["strategy", "state", "command", "none"].map((pattern) => ({ pattern, why: "Because." })),
};
const code = (extra = "") => `class Meter {\n    int fee(int minutes) {\n        return Rates.of(minutes);\n    }\n${extra}}\n`;

let root: string;

function write(file: string, content: string) {
  mkdirSync(join(root, "parking"), { recursive: true });
  writeFileSync(join(root, "parking", file), content);
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "practice-"));
  write("Shown.java", code());
  write("Hidden.java", "class Rates { static int of(int minutes) { return minutes; } }");
});
afterEach(() => rmSync(root, { recursive: true }));

// Compiling takes a while on a slow machine.
describe("checkQuestion", { timeout: 30_000 }, () => {
  it("accepts a complete question", async () => {
    expect(await checkQuestion(root, question)).toEqual([]);
  });

  it("reports code that doesn't compile, and code that is missing", async () => {
    rmSync(join(root, "parking/Hidden.java"));
    expect((await checkQuestion(root, question)).join()).toMatch(/parking: .*Shown\.java:3: error/s);
    rmSync(join(root, "parking/Shown.java"));
    expect(await checkQuestion(root, question)).toEqual(["parking: Shown.java is missing"]);
  });

  it("needs four different, known choices that include the answer", async () => {
    const problems = async (choices: Question["choices"]) => (await checkQuestion(root, { ...question, choices })).join();
    expect(await problems(question.choices.slice(1))).toMatch(/four different choices.*answer/s);
    expect(await problems([...question.choices.slice(0, 3), { pattern: "state", why: "Again." }])).toMatch(/four different choices/);
    expect(await problems([...question.choices.slice(0, 3), { pattern: "magic", why: "Hm." }])).toMatch(/unknown pattern "magic"/);
  });

  it("needs an explanation for every choice", async () => {
    const choices = question.choices.map((choice, index) => (index === 2 ? { ...choice, why: " " } : choice));
    expect(await checkQuestion(root, { ...question, choices })).toEqual(['parking: no explanation for "command"']);
  });
});

describe("checkText", () => {
  it("accepts short code", () => {
    expect(checkText(code())).toEqual([]);
  });

  it("reports code that is too long, too wide or names a pattern", () => {
    expect(checkText(code("    //\n".repeat(30)))).toEqual(["Shown.java has more than 28 lines"]);
    expect(checkText(code(`    // ${"x".repeat(80)}\n`))).toEqual(["Shown.java has a line longer than 76"]);
    expect(checkText(code("    int templateMethod;\n"))).toEqual(['Shown.java gives away "template-method"']);
  });
});

describe("checkCoverage", () => {
  it("wants every pattern once, and three questions without one", () => {
    expect(checkCoverage([question])).toContain('practice: needs 1 question for "observer", but has 0');
    expect(checkCoverage([question])).toContain('practice: needs 3 questions for "none", but has 0');
    expect(checkCoverage([question, question])).toContain('practice: needs 1 question for "strategy", but has 2');
  });
});
