import type { RunResult, RunStatus } from "@/lib/runApi";
import type { RunState, Source } from "./useRun";

const names: Record<Source, string> = { yours: "Your code", solution: "The solution" };

const outcomes: Record<Exclude<RunStatus, "SUCCESS">, { title: string; help: string }> = {
  COMPILE_ERROR: { title: "doesn't compile", help: "Java found a problem before running anything. Start with the first error." },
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

export function OutputPane({ state }: { state: RunState }) {
  const failed = state.kind === "failed" || (state.kind === "finished" && state.result.status !== "SUCCESS");
  return (
    <section aria-label="Output" className="h-full overflow-auto bg-card px-4 py-3" tabIndex={0}>
      <p role="status" className={`text-sm font-semibold ${failed ? "text-destructive" : ""}`}>
        {headline(state)}
      </p>
      {state.kind === "idle" && <p className="text-sm text-muted-foreground">Run the code to see its output here.</p>}
      {state.kind === "finished" && <Result result={state.result} />}
    </section>
  );
}

function Result({ result }: { result: RunResult }) {
  const { status, stdout, stderr, truncated } = result;
  return (
    <>
      {status !== "SUCCESS" && <p className="mt-1 text-sm text-muted-foreground">{outcomes[status].help}</p>}
      {stdout && <pre className="mt-3 font-mono text-sm whitespace-pre-wrap">{stdout}</pre>}
      {stderr && <pre className="mt-3 font-mono text-sm whitespace-pre-wrap text-destructive">{stderr}</pre>}
      {!stdout && !stderr && <p className="mt-1 text-sm text-muted-foreground">The program printed nothing.</p>}
      {truncated && <p className="mt-3 text-sm text-muted-foreground">Only the first 64 KB of output is shown.</p>}
    </>
  );
}
