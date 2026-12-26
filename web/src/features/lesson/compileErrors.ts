import type { SourceFile } from "./lessons";

export type CompileError = {
  /** Which line of the compiler's output it was read from, starting at 0. */
  outputLine: number;
  file: string;
  /** Starts at 1, as in the output. */
  line: number;
  /** Starts at 0. */
  column: number;
  message: string;
};

/** `lineNow` is missing once the learner has changed the line. */
export type LocatedError = CompileError & { lineNow?: number };

const ERROR = /^(\w+\.java):(\d+): error: (.*)$/;
const CARET = /^\s*\^$/;

/** Reads the errors from the output of javac. */
export function findErrors(output: string): CompileError[] {
  const errors: CompileError[] = [];
  let current: CompileError | undefined;
  let afterCaret = false;
  output.split("\n").forEach((text, outputLine) => {
    const [, file, line, message] = ERROR.exec(text) ?? [];
    if (file && line && message !== undefined) {
      current = { outputLine, file, line: Number(line), column: 0, message };
      errors.push(current);
      afterCaret = false;
    } else if (!current) {
      return;
    } else if (!afterCaret && CARET.test(text)) {
      current.column = text.indexOf("^");
      afterCaret = true;
    } else if (afterCaret && /^\s+\S/.test(text)) {
      // Details such as "symbol: class Order".
      current.message += `\n${text.trim().replace(/\s+/g, " ")}`;
    } else if (afterCaret) {
      current = undefined;
    }
  });
  return errors;
}

/** Finds where the errors are now, after the files may have been edited. Leaves out deleted files. */
export function locate(errors: CompileError[], ran: SourceFile[], now: SourceFile[]): LocatedError[] {
  return errors.flatMap((error) => {
    const before = ran.find(({ name }) => name === error.file);
    const after = now.find(({ name }) => name === error.file);
    return before && after ? [{ ...error, lineNow: followLine(error.line, before.content, after.content) }] : [];
  });
}

/** The new number of a line, or undefined if that line was changed. */
function followLine(line: number, before: string, after: string): number | undefined {
  if (before === after) return line;
  const old = before.split("\n");
  const current = after.split("\n");
  const shortest = Math.min(old.length, current.length);
  let top = 0;
  while (top < shortest && old[top] === current[top]) top++;
  let bottom = 0;
  while (bottom < shortest - top && old.at(-1 - bottom) === current.at(-1 - bottom)) bottom++;

  if (line <= top) return line;
  if (line > old.length - bottom) return line + current.length - old.length;

  // Between two edits, a line can still be recognized if there is only one like it.
  const text = old[line - 1];
  const isSame = (candidate: string) => candidate === text;
  const middle = current.slice(top, current.length - bottom);
  const unique = old.slice(top, old.length - bottom).filter(isSame).length === 1 && middle.filter(isSame).length === 1;
  return unique ? top + middle.findIndex(isSame) + 1 : undefined;
}
