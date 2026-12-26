import { Check, CircleAlert, LoaderCircle } from "lucide-react";
import { Fragment } from "react";
import type { RunResult, RunStatus } from "@/lib/runApi";
import { comparisonHelp, comparisonSummary, DifferentOutput } from "./ComparedOutput";
import type { Comparison, Difference } from "./compareOutput";
import type { LocatedError } from "./compileErrors";
import type { RunState, Source } from "./useRun";

const names: Record<Source, string> = { yours: "Your code", solution: "The solution" };

const outcomes: Record<Exclude<RunStatus, "SUCCESS">, { title: string; help: string }> = {
  COMPILE_ERROR: { title: "doesn't compile", help: "Java found a problem before running anything. Start with the first error, and select it to go to the line." },
  RUNTIME_ERROR: { title: "stopped with an error", help: "It started, then something went wrong. Look for the first line below that names one of your files." },
  TIMEOUT: { title: "took too long and was stopped", help: "The limit is 10 seconds. Look for a loop that never ends." },
  MEMORY_LIMIT: { title: "ran out of memory", help: "Look for a list or loop that keeps growing." },
};

function headline(state: RunState): string {
  switch (state.kind) {
    case "idle":
      return "";
    case "running":
      return state.source === "yours" ? "Running your code…" : "Running the solution…";
    case "failed":
      return state.message;
    case "finished": {
      const { status, durationMs } = state.result;
      const name = names[state.source];
      return status === "SUCCESS"
        ? `${name} finished in ${(durationMs / 1000).toFixed(1)} s`
        : `${name} ${outcomes[status].title}`;
    }
  }
}

type Compared = {
  /** Missing if there is nothing to compare, as after an error. */
  comparison?: Comparison;
  /** The starter code ran without any change. */
  untouched?: boolean;
};

type ErrorLinks = {
  /** Errors that lead to a place in the editor. */
  errors: LocatedError[];
  onOpenError: (error: LocatedError) => void;
};

export function OutputPane({ state, comparison, untouched = false, ...links }: { state: RunState } & Compared & ErrorLinks) {
  const failed = state.kind === "failed" || (state.kind === "finished" && state.result.status !== "SUCCESS");
  return (
    <section aria-label="Output" className="h-full overflow-auto bg-editor-deep px-4 py-3 text-on-dark -outline-offset-2 scheme-dark dark-area" tabIndex={0}>
      <div role="status" className="text-sm font-semibold">
        <p className={`flex items-center gap-2 ${failed ? "text-danger-on-dark" : ""}`}>
          <StateIcon running={state.kind === "running"} failed={failed} succeeded={state.kind === "finished" && !failed} />
          {headline(state)}
        </p>
        {comparison && (
          <p className="mt-1">
            {comparisonSummary(comparison)}{" "}
            <span className="font-normal text-on-dark-muted">{comparisonHelp(comparison, untouched)}</span>
          </p>
        )}
      </div>
      {state.kind === "idle" && <p className="text-sm text-on-dark-muted">Run the code to see its output here.</p>}
      {state.kind === "finished" && <Result result={state.result} difference={comparison?.kind === "different" ? comparison : undefined} {...links} />}
    </section>
  );
}

function StateIcon({ running, failed, succeeded }: { running: boolean; failed: boolean; succeeded: boolean }) {
  if (running) return <LoaderCircle aria-hidden className="size-4 text-amber motion-safe:animate-spin" />;
  if (failed) return <CircleAlert aria-hidden className="size-4 shrink-0" />;
  return succeeded ? <Check aria-hidden strokeWidth={3} className="size-4 text-code-string" /> : null;
}

/** Shows the text as it is, with a button for each line that names an error. */
function ErrorText({ text, errors, onOpenError }: { text: string } & ErrorLinks) {
  return text.split("\n").map((line, index, lines) => {
    const error = errors.find(({ outputLine }) => outputLine === index);
    const end = index < lines.length - 1 ? "\n" : "";
    if (!error) return line + end;
    return (
      <Fragment key={index}>
        <button
          type="button"
          onClick={() => onOpenError(error)}
          className="text-left underline decoration-danger-on-dark/50 underline-offset-4 hover:text-white hover:decoration-white"
        >
          {line}
        </button>
        {end}
      </Fragment>
    );
  });
}

function Result({ result, difference, ...links }: { result: RunResult; difference?: Difference } & ErrorLinks) {
  const { status, stdout, stderr, truncated } = result;
  return (
    <>
      {status !== "SUCCESS" && <p className="mt-1 text-sm text-on-dark-muted">{outcomes[status].help}</p>}
      {stdout && !difference && <pre className="mt-3 font-mono text-sm whitespace-pre-wrap">{stdout}</pre>}
      {stderr && <pre className="mt-3 font-mono text-sm whitespace-pre-wrap text-danger-on-dark"><ErrorText text={stderr} {...links} /></pre>}
      {!stdout && !stderr && <p className="mt-1 text-sm text-on-dark-muted">The program printed nothing.</p>}
      {difference && <DifferentOutput text={stdout} difference={difference} />}
      {truncated && <p className="mt-3 text-sm text-on-dark-muted">Only the first 64 KB of output is shown.</p>}
    </>
  );
}
