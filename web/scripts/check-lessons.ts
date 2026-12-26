// Checks every lesson: required files and sections, and that all Java code compiles and runs.
// Without a slug, it also checks the questions of the practice page.
// Usage: npm run check:lessons [-- slug ...]   Needs Java 21 or later.
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import { basename, join } from "node:path";
import { promisify } from "node:util";
import { checkPractice } from "./check-practice.ts";

const run = promisify(execFile);

/** Every pattern has its own lesson, plus extra examples in the folders 2 and 3. */
const EXTRA_EXAMPLES = ["2", "3"];

const SECTIONS = ["Problem", "Pattern idea", "Your task", "What changed", "When to use it, and when not to"];
const EXTRA_SECTIONS = ["Problem", "How the pattern fits", "Your task", "What changed"];
const MAX_HINTS = 2;
const FILE_NAME = /^[A-Z][A-Za-z0-9_]{0,94}\.java$/;
const MAX_FILES = 20;
const MAX_BYTES = 64 * 1024;

/** Returns one message per problem, or an empty list if the lesson is fine. */
export async function checkLesson(folder: string, name = basename(folder)): Promise<string[]> {
  const extra = name.includes("/");
  const missing = ["lesson.mdx", ...(extra ? [] : ["diagram.svg", "diagram-dark.svg"]), "expected-output.txt"]
    .filter((file) => !existsSync(join(folder, file)))
    .map((file) => `${name}/${file}: file is missing`);
  const text = existsSync(join(folder, "lesson.mdx")) ? checkText(folder, name, extra) : [];
  const code = await Promise.all([checkCode(folder, name, "starter"), checkCode(folder, name, "solution")]);
  return [...missing, ...text, ...code.flat()];
}

function checkText(folder: string, name: string, extra: boolean): string[] {
  const text = readFileSync(join(folder, "lesson.mdx"), "utf8");
  const errors: string[] = [];
  if (!/^export const version = [1-9]\d*;$/m.test(text)) errors.push(`${name}/lesson.mdx: missing "export const version"`);
  if (!extra && !/<Diagram\s+alt="[^"]+"/.test(text)) errors.push(`${name}/lesson.mdx: missing diagram, or it has no description`);
  const headings = [...text.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
  let position = 0;
  for (const section of extra ? EXTRA_SECTIONS : SECTIONS) {
    const found = headings.indexOf(section, position);
    if (found === -1) errors.push(`${name}/lesson.mdx: missing or misplaced section "${section}"`);
    else position = found + 1;
  }
  // The hints belong to the task, and come before the extra challenge.
  const task = /^## Your task$(.*?)(?=^\*\*Go further|^## )/ms.exec(text)?.[1];
  const hints = task?.match(/^<Hint>$/gm)?.length ?? 0;
  if (task !== undefined && (hints < 1 || hints > MAX_HINTS)) {
    errors.push(`${name}/lesson.mdx: the task needs one or two hints, but has ${hints}`);
  }
  return errors;
}

async function checkCode(folder: string, name: string, version: "starter" | "solution"): Promise<string[]> {
  const label = `${name}/${version}`;
  const source = join(folder, version);
  const files = existsSync(source) ? readdirSync(source) : [];
  if (!files.includes("Main.java")) return [`${label}: Main.java is missing`];

  const errors = files
    .filter((file) => !FILE_NAME.test(file))
    .map((file) => `${label}/${file}: the run API does not accept this file name`);
  if (files.length > MAX_FILES) errors.push(`${label}: more than ${MAX_FILES} files`);
  const bytes = files.reduce((sum, file) => sum + readFileSync(join(source, file)).length, 0);
  if (bytes > MAX_BYTES) errors.push(`${label}: larger than 64 KB`);
  if (errors.length > 0) return errors;

  const classes = mkdtempSync(join(tmpdir(), "ldp-classes-"));
  try {
    await run("javac", ["--release", "21", "-encoding", "UTF-8", "-d", classes, ...files], { cwd: source });
    const { stdout } = await run("java", ["-XX:TieredStopAtLevel=1", "-Dstdout.encoding=UTF-8", "-cp", classes, "Main"], {
      timeout: 10_000,
    });
    if (version === "starter") return [];
    const expectedFile = join(folder, "expected-output.txt");
    const expected = existsSync(expectedFile) ? readFileSync(expectedFile, "utf8") : stdout;
    return stdout === expected ? [] : [`${label}: unexpected output\n--- expected\n${expected}--- actual\n${stdout}`];
  } catch (error) {
    const details = error as { stderr?: string; message: string };
    return [`${label}: ${details.stderr || details.message}`];
  } finally {
    rmSync(classes, { recursive: true });
  }
}

if (import.meta.main) {
  const root = join(import.meta.dirname, "../../content/patterns");
  const chosen = process.argv.slice(2);
  const slugs = chosen.length > 0 ? chosen : readdirSync(root);
  const examples = slugs.flatMap((slug) => [slug, ...EXTRA_EXAMPLES.map((number) => `${slug}/${number}`)]);
  const waiting = [...examples];
  const errors: string[] = [];
  const worker = async () => {
    for (let id = waiting.shift(); id; id = waiting.shift()) errors.push(...(await checkLesson(join(root, id), id)));
  };
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, worker));

  const practice = chosen.length > 0 ? undefined : await checkPractice(join(root, "../practice"));
  errors.push(...(practice?.errors ?? []));

  for (const error of errors) console.error(error);
  const checked = `${examples.length} examples${practice ? ` and ${practice.count} practice questions` : ""}`;
  console.log(`${checked} checked, ${errors.length} problems found`);
  process.exitCode = errors.length > 0 ? 1 : 0;
}
