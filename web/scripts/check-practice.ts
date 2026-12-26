// Checks the questions of the practice page. Runs as part of: npm run check:lessons
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { patterns } from "../src/features/lesson/patterns.ts";

const run = promisify(execFile);
const NONE = "none";
const MAX_LINES = 28;
const MAX_WIDTH = 76;

export type Question = {
  /** Also the name of the folder with its code. */
  id: string;
  /** What is about to happen to the code. It often decides which pattern fits. */
  change: string;
  answer: string;
  /** "alsoFits" marks a choice that somebody could well defend. */
  choices: { pattern: string; why: string; alsoFits?: boolean }[];
};

const known = [...patterns.map(({ slug }) => slug), NONE];

/** Returns one message per problem. */
export async function checkQuestion(root: string, { id, change, answer, choices }: Question): Promise<string[]> {
  const errors: string[] = [];
  const names = choices.map(({ pattern }) => pattern);
  if (names.length !== 4 || new Set(names).size !== 4) errors.push("needs four different choices");
  if (!names.includes(answer)) errors.push("the answer isn't one of the choices");
  if (!change.trim()) errors.push("doesn't say what is about to change");
  for (const { pattern, why } of choices) {
    if (!known.includes(pattern)) errors.push(`unknown pattern "${pattern}"`);
    if (!why.trim()) errors.push(`no explanation for "${pattern}"`);
  }
  errors.push(...(await checkCode(join(root, id))));
  return errors.map((error) => `${id}: ${error}`);
}

async function checkCode(folder: string): Promise<string[]> {
  const shown = join(folder, "Shown.java");
  if (!existsSync(shown)) return ["Shown.java is missing"];
  const text = readFileSync(shown, "utf8").trimEnd();
  const errors = checkText(text);

  const files = [shown, join(folder, "Hidden.java")].filter((file) => existsSync(file));
  const classes = mkdtempSync(join(tmpdir(), "ldp-practice-"));
  try {
    await run("javac", ["--release", "21", "-encoding", "UTF-8", "-d", classes, ...files]);
  } catch (error) {
    errors.push((error as { stderr?: string }).stderr || String(error));
  } finally {
    rmSync(classes, { recursive: true });
  }
  return errors;
}

/** The code has to fit on the page, and must not contain the name of a pattern. */
export function checkText(text: string): string[] {
  const errors: string[] = [];
  const lines = text.split("\n");
  if (lines.length > MAX_LINES) errors.push(`Shown.java has more than ${MAX_LINES} lines`);
  if (lines.some((line) => line.length > MAX_WIDTH)) errors.push(`Shown.java has a line longer than ${MAX_WIDTH}`);
  for (const { slug } of patterns) {
    if (text.toLowerCase().includes(slug.replaceAll("-", ""))) errors.push(`Shown.java gives away "${slug}"`);
  }
  return errors;
}

/** Every pattern is the answer once, and three questions need no pattern at all. */
export function checkCoverage(questions: Question[]): string[] {
  return known.flatMap((pattern) => {
    const wanted = pattern === NONE ? 3 : 1;
    const count = questions.filter(({ answer }) => answer === pattern).length;
    return count === wanted ? [] : [`practice: needs ${wanted} question${wanted > 1 ? "s" : ""} for "${pattern}", but has ${count}`];
  });
}

export async function checkPractice(root: string): Promise<{ count: number; errors: string[] }> {
  const questions = JSON.parse(readFileSync(join(root, "questions.json"), "utf8")) as Question[];
  const errors = checkCoverage(questions);
  for (const question of questions) errors.push(...(await checkQuestion(root, question)));
  return { count: questions.length, errors };
}
