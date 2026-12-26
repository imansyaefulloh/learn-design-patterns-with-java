import type { SourceFile } from "./lessons";

export type Line = { number: number; text: string; differs: boolean };
/** Lines that belong next to each other. A side is missing where only the other one has a line. */
export type Row = { yours?: Line; solution?: Line };
/** A file by name. A side is missing if it has no such file. */
export type FilePair = { name: string; yours: string | undefined; solution: string | undefined };

export function compareFiles(yours: SourceFile[], solution: SourceFile[]): FilePair[] {
  const content = (files: SourceFile[], name: string) => files.find((file) => file.name === name)?.content;
  const names = new Set([...yours, ...solution].map((file) => file.name));
  return [...names].map((name) => ({ name, yours: content(yours, name), solution: content(solution, name) }));
}

/** Lines up two versions of a file. Indentation and empty lines don't count as differences. */
export function compareCode(yours: string, solution: string): Row[] {
  const a = toLines(yours);
  const b = toLines(solution);
  const rows: Row[] = [];
  let i = 0;
  let j = 0;
  const addUntil = (endA: number, endB: number) => {
    while (i < endA || j < endB) {
      rows.push({ yours: i < endA ? line(a, i++) : undefined, solution: j < endB ? line(b, j++) : undefined });
    }
  };
  for (const [sameA, sameB] of matches(a.map((text) => text.trim()), b.map((text) => text.trim()))) {
    addUntil(sameA, sameB);
    rows.push({ yours: line(a, i++, false), solution: line(b, j++, false) });
  }
  addUntil(a.length, b.length);
  return rows;
}

function toLines(text: string): string[] {
  const trimmed = text.trimEnd();
  return trimmed === "" ? [] : trimmed.split("\n").map((each) => each.trimEnd());
}

const line = (lines: string[], index: number, differs = true): Line => {
  const text = lines[index] ?? "";
  return { number: index + 1, text, differs: differs && text !== "" };
};

/** Brackets and empty lines are everywhere, so they say little about which lines belong together. */
const weight = (text: string) => (/\w/.test(text) ? 100 : 1);

/** The equal lines that belong together, in order: the heaviest common subsequence. */
function matches(a: string[], b: string[]): [number, number][] {
  const width = b.length + 1;
  const best = new Uint32Array((a.length + 1) * width);
  const at = (i: number, j: number) => best[i * width + j] ?? 0;
  for (let i = a.length - 1; i >= 0; i--) {
    const own = weight(a[i] ?? "");
    for (let j = b.length - 1; j >= 0; j--) {
      const skip = Math.max(at(i + 1, j), at(i, j + 1));
      best[i * width + j] = a[i] === b[j] ? Math.max(skip, own + at(i + 1, j + 1)) : skip;
    }
  }
  const found: [number, number][] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j] && at(i, j) === weight(a[i] ?? "") + at(i + 1, j + 1)) found.push([i++, j++]);
    else if (at(i + 1, j) >= at(i, j + 1)) i++;
    else j++;
  }
  return found;
}
