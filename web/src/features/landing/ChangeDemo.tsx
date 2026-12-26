import { LoaderCircle, Play, Plus, Undo2 } from "lucide-react";
import { useState } from "react";
import { JavaCode } from "@/components/JavaCode";
import { useRun, type RunState } from "@/features/lesson/useRun";
import { linesOf, programOf, type Version } from "./demoCode";

/** The same change made to messy code and to a pattern, because that's when the difference shows. */
export function ChangeDemo() {
  const [changed, setChanged] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl bg-editor text-on-dark shadow-[0_24px_60px_-20px_rgb(13_26_44/0.55)] dark-area">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 bg-editor-deep px-5 py-4 sm:px-6">
        <p className="text-lg font-medium text-white">Customers want their parcels delivered by drone.</p>
        <button
          type="button"
          onClick={() => setChanged(!changed)}
          className="inline-flex h-11 items-center gap-2 rounded-md bg-amber px-5 font-semibold text-primary press hover:bg-white"
        >
          {changed ? <Undo2 aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" strokeWidth={3} />}
          {changed ? "Take it back" : "Add drone delivery"}
        </button>
      </div>
      <p role="status" aria-label="Effect of the change" className="sr-only">
        {changed && "Messy: 2 methods that already worked were edited. With Strategy: 1 new class was added, and no old rule was touched."}
      </p>
      <div className="grid gap-px bg-editor-line lg:grid-cols-2">
        {/* A new key drops the output of the code before the change. */}
        <Panel key={`messy-${changed}`} version="messy" changed={changed} />
        <Panel key={`strategy-${changed}`} version="strategy" changed={changed} />
      </div>
    </div>
  );
}

const about: Record<Version, { title: string; before: string; after: string; hint: string }> = {
  messy: { title: "Messy", before: "Two methods know every way to ship.", after: "2 methods edited that already worked", hint: "Go ahead, this is real Java." },
  strategy: { title: "With Strategy", before: "Each way to ship has its own class.", after: "1 new class, no old rule touched", hint: "This version prints exactly the same." },
};

function Panel({ version, changed }: { version: Version; changed: boolean }) {
  const { state, run } = useRun();
  const { title, before, after, hint } = about[version];
  const running = state.kind === "running";
  return (
    <div role="group" aria-label={title} className="flex min-w-0 flex-col bg-editor">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 pt-4 pb-2 sm:px-6">
        <h2 className="font-semibold text-white">{title}</h2>
        <p className={`text-sm ${changed ? "code-swap rounded-full bg-amber/15 px-3 py-1 font-medium text-amber" : "py-1 text-on-dark-muted"}`}>
          {changed ? after : before}
        </p>
      </div>
      <pre
        tabIndex={0}
        role="region"
        aria-label={`${title} code`}
        className="overflow-x-auto py-3 font-mono text-xs leading-[1.65] -outline-offset-2 scheme-dark sm:text-[0.8125rem] lg:h-[27rem]"
      >
        <span className="block w-max min-w-full">
          {linesOf(version, changed).map(({ text, added }, index) => (
            <span key={index} className={`block px-5 sm:px-6 ${added ? "added-line bg-amber/15 shadow-[inset_3px_0_0_var(--amber)]" : ""}`}>
              <JavaCode code={`${text}\n`} />
            </span>
          ))}
        </span>
      </pre>
      <div className="mt-auto flex min-h-28 items-start gap-4 border-t border-editor-line px-5 py-4 sm:px-6">
        <button
          type="button"
          disabled={running}
          aria-label={`Run ${title}`}
          onClick={() => void run(programOf(version, changed), version === "messy" ? "yours" : "solution")}
          className="inline-flex h-9 shrink-0 items-center gap-2 rounded-md border border-on-dark-muted px-3.5 text-sm font-semibold text-white press hover:border-white hover:bg-white hover:text-primary disabled:opacity-60"
        >
          {running ? <LoaderCircle aria-hidden className="size-3.5 motion-safe:animate-spin" /> : <Play aria-hidden className="size-3.5 fill-current" />} Run
        </button>
        <Output state={state} hint={hint} />
      </div>
    </div>
  );
}

function Output({ state, hint }: { state: RunState; hint: string }) {
  const finished = state.kind === "finished" ? state.result : undefined;
  const succeeded = finished?.status === "SUCCESS";
  return (
    <div className="min-w-0 flex-1">
      <p role="status" className="py-2 text-sm leading-5 text-on-dark-muted">
        {state.kind === "idle" && hint}
        {state.kind === "running" && "Compiling and running…"}
        {state.kind === "failed" && state.message}
        {finished && (succeeded ? `Finished in ${(finished.durationMs / 1000).toFixed(1)} s` : "The program didn't finish. Try again in a moment.")}
      </p>
      {succeeded && <pre className="code-swap overflow-x-auto font-mono text-xs leading-relaxed text-white">{finished.stdout}</pre>}
    </div>
  );
}
