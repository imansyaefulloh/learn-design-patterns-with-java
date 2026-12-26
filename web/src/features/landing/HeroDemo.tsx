import { ArrowRight, Play } from "lucide-react";
import { Tabs } from "radix-ui";
import { useState } from "react";
import { Link } from "react-router";
import { useRun, type RunState } from "@/features/lesson/useRun";
import { demo, type Version } from "./demoCode";
import { JavaCode } from "@/components/JavaCode";

const versions: Version[] = ["messy", "clean"];

/** A lesson in miniature. Run uses the same sandbox as the real ones. */
export function HeroDemo() {
  const [version, setVersion] = useState<Version>("messy");
  const { state, run } = useRun();
  const running = state.kind === "running";

  return (
    <Tabs.Root
      value={version}
      onValueChange={(value) => setVersion(value as Version)}
      className="min-w-0 overflow-hidden rounded-lg border border-editor-line bg-editor text-on-dark"
    >
      <div className="flex items-end justify-between gap-2 border-b border-editor-line px-2 pt-2">
        <Tabs.List aria-label="Version of the code" className="flex">
          {versions.map((id) => (
            <Tabs.Trigger
              key={id}
              value={id}
              className="-mb-px border-b-2 border-transparent px-3 pt-1.5 pb-2.5 text-sm font-medium text-on-dark-muted -outline-offset-2 hover:text-white data-[state=active]:border-amber data-[state=active]:text-white"
            >
              {demo[id].label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <span className="hidden px-2 pb-2.5 font-mono text-xs text-on-dark-muted sm:block">Main.java</span>
      </div>

      {versions.map((id) => (
        <Tabs.Content key={id} value={id} tabIndex={-1} className="code-swap">
          <p className="px-5 pt-4 text-sm text-on-dark-muted">{demo[id].note}</p>
          <pre
            tabIndex={0}
            aria-label={`${demo[id].label} code`}
            role="region"
            className="h-[23rem] overflow-auto px-5 py-4 font-mono text-[0.8125rem] leading-[1.55] -outline-offset-2 scheme-dark [scrollbar-color:#4a6488_transparent]"
          >
            <JavaCode code={demo[id].code} />
          </pre>
        </Tabs.Content>
      ))}

      <div className="flex min-h-30 flex-wrap items-start gap-x-5 gap-y-3 border-t border-editor-line bg-editor-deep p-4">
        <button
          type="button"
          disabled={running}
          onClick={() => void run([{ name: "Main.java", content: demo[version].code }], version === "messy" ? "yours" : "solution")}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-amber px-4 text-sm font-semibold text-primary transition-colors hover:bg-white disabled:opacity-60"
        >
          <Play aria-hidden className="size-4 fill-current" />
          {running ? "Running…" : "Run"}
        </button>
        <div className="min-w-0 flex-1 basis-52">
          <Output state={state} />
        </div>
        {state.kind === "finished" && (
          <Link to="/patterns/strategy" className="inline-flex h-9 items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
            Open the full lesson <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>
    </Tabs.Root>
  );
}

function Output({ state }: { state: RunState }) {
  const finished = state.kind === "finished" ? state.result : undefined;
  const succeeded = finished?.status === "SUCCESS";
  return (
    <>
      <p role="status" className="py-1.5 text-sm text-on-dark-muted">
        {state.kind === "idle" && "Go ahead, this is real Java. Both versions print the same."}
        {state.kind === "running" && "Compiling and running…"}
        {state.kind === "failed" && state.message}
        {finished && (succeeded ? `Finished in ${(finished.durationMs / 1000).toFixed(1)} s` : "The program didn't finish. Try again in a moment.")}
      </p>
      {succeeded && <pre className="font-mono text-[0.8125rem] leading-relaxed text-white">{finished.stdout}</pre>}
    </>
  );
}
