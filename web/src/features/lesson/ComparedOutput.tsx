import type { Comparison, Difference } from "./compareOutput";

/** Compares the learner's output with the solution's. It never says "correct", because output can't show whether a pattern was used. */
export function comparisonSummary(comparison: Comparison): string {
  if (comparison.kind === "same") return "Your output matches the solution's.";
  const { line, yours, solution } = comparison;
  if (yours === undefined) {
    return line === 1 ? "The solution prints something." : `Your output ends after line ${line - 1}. The solution's goes on.`;
  }
  if (solution === undefined) {
    return line === 1 ? "The solution prints nothing." : `The solution's output ends after line ${line - 1}. Yours goes on.`;
  }
  return `Line ${line} differs from the solution's output.`;
}

export function comparisonHelp(comparison: Comparison, untouched: boolean): string {
  if (comparison.kind === "same") {
    return untouched
      ? "The starter already prints this. Your task is to change how the code is built."
      : "Output doesn't show how your code is built. Look at the solution to compare that.";
  }
  return untouched ? "" : "That's fine if you changed what the program prints on purpose.";
}

/** What the program printed, with the first different line above the one from the solution. */
export function DifferentOutput({ text, difference }: { text: string; difference: Difference }) {
  const { line, yours, solution } = difference;
  const lines = text.trimEnd().split("\n");
  return (
    <pre className="mt-2 font-mono text-sm whitespace-pre-wrap">
      {line > 1 && lines.slice(0, line - 1).join("\n")}
      {yours !== undefined && (
        <mark className="block min-h-[1lh] border-l-2 border-amber bg-amber/15 pl-2 text-inherit">{lines[line - 1]}</mark>
      )}
      {solution !== undefined && (
        <span className="block border-l-2 border-code-string pl-2 text-code-string">
          <span className="font-sans text-on-dark-muted">Solution: </span>
          {solution === "" ? <span className="font-sans italic">(an empty line)</span> : <span>{solution}</span>}
        </span>
      )}
      {lines.slice(line).join("\n")}
    </pre>
  );
}
