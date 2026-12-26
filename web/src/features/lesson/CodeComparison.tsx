import { useMemo } from "react";
import { JavaCode } from "@/components/JavaCode";
import { compareCode, type FilePair, type Line } from "./compareCode";

/** One file in two versions, side by side. On narrow screens, one below the other. */
export function CodeComparison({ file }: { file: FilePair }) {
  const { yours, solution } = file;
  const rows = useMemo(() => compareCode(yours ?? "", solution ?? ""), [yours, solution]);
  const inBoth = yours !== undefined && solution !== undefined;
  const same = inBoth && !rows.some((row) => row.yours?.differs || row.solution?.differs);

  return (
    <div
      role="region"
      aria-label={`${file.name}, your code and the solution`}
      tabIndex={0}
      className="h-full overflow-y-auto font-mono text-[13px] leading-[1.55] text-on-dark -outline-offset-2"
    >
      {same && <p className="border-b border-editor-line px-4 py-2 font-sans text-sm">This file is the same in both.</p>}
      {/* Both sides use the same rows, so lines that belong together stay next to each other, even when they wrap. */}
      <div className="lg:grid lg:grid-cols-2" style={{ gridTemplateRows: `auto repeat(${Math.max(rows.length, 1)}, auto)` }}>
        <Side title="Your code" missing={yours === undefined && "You don't have this file."} lines={rows.map((row) => row.yours)} mark={inBoth} />
        <Side title="Solution" missing={solution === undefined && "The solution doesn't have this file."} lines={rows.map((row) => row.solution)} mark={inBoth} />
      </div>
    </div>
  );
}

type SideProps = { title: string; missing: string | false; lines: (Line | undefined)[]; mark: boolean };

function Side({ title, missing, lines, mark }: SideProps) {
  return (
    <div
      role="group"
      aria-label={title}
      className="min-w-0 pb-4 lg:grid lg:grid-rows-subgrid lg:pb-0 lg:not-first:border-l lg:not-first:border-editor-line"
      style={{ gridRow: "1 / -1" }}
    >
      <p className="sticky top-0 bg-editor px-4 py-2 font-sans text-xs font-semibold text-on-dark-muted">{title}</p>
      {missing && <p className="px-4 font-sans text-sm text-on-dark-muted">{missing}</p>}
      {!missing &&
        lines.map((line, index) =>
          line ? <CodeLine key={index} line={line} marked={mark && line.differs} /> : <div key={index} aria-hidden className="max-lg:hidden" />,
        )}
    </div>
  );
}

function CodeLine({ line, marked }: { line: Line; marked: boolean }) {
  const Text = marked ? "mark" : "div";
  return (
    <div className={`grid grid-cols-[3rem_minmax(0,1fr)] border-l-2 ${marked ? "border-on-dark-muted bg-editor-mark" : "border-transparent"}`}>
      <span aria-hidden className="pr-3 text-right text-on-dark-muted select-none">
        {line.number}
      </span>
      <Text className="min-h-[1.55em] bg-transparent pr-3 [tab-size:4] wrap-anywhere whitespace-pre-wrap text-inherit">
        <JavaCode code={line.text} />
      </Text>
    </div>
  );
}
