import { useCallback, useRef, useState } from "react";
import { RunError, runCode, type RunResult } from "@/lib/runApi";
import type { SourceFile } from "./lessons";

/** Whose code a run belongs to. */
export type Source = "yours" | "solution";

export type RunState =
  | { kind: "idle" }
  | { kind: "running"; source: Source }
  | { kind: "finished"; source: Source; result: RunResult }
  | { kind: "failed"; message: string };

export function useRun() {
  const [state, setState] = useState<RunState>({ kind: "idle" });
  const active = useRef(false);

  const run = useCallback(async (files: SourceFile[], source: Source) => {
    if (active.current) return;
    active.current = true;
    setState({ kind: "running", source });
    try {
      setState({ kind: "finished", source, result: await runCode(files) });
    } catch (error) {
      setState({ kind: "failed", message: error instanceof RunError ? error.message : "Something went wrong. Try again." });
    } finally {
      active.current = false;
    }
  }, []);

  return { state, run };
}
