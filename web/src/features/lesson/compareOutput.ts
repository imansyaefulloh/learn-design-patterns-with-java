/** The first line that differs, starting at 1. A side is missing if its output has already ended. */
export type Difference = { kind: "different"; line: number; yours?: string; solution?: string };
export type Comparison = { kind: "same" } | Difference;

/** Compares two outputs line by line, ignoring what nobody can see. */
export function compareOutput(yours: string, solution: string): Comparison {
  const a = visibleLines(yours);
  const b = visibleLines(solution);
  for (let index = 0; index < Math.max(a.length, b.length); index++) {
    if (a[index] !== b[index]) return { kind: "different", line: index + 1, yours: a[index], solution: b[index] };
  }
  return { kind: "same" };
}

function visibleLines(text: string): string[] {
  const trimmed = text.trimEnd();
  return trimmed === "" ? [] : trimmed.split("\n").map((line) => line.trimEnd());
}
