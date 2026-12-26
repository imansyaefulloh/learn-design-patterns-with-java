import type { SourceFile } from "@/features/lesson/lessons";

export type RunStatus = "SUCCESS" | "COMPILE_ERROR" | "RUNTIME_ERROR" | "TIMEOUT" | "MEMORY_LIMIT";

export type RunResult = {
  status: RunStatus;
  stdout: string;
  stderr: string;
  /** Null when the run was killed. */
  exitCode: number | null;
  durationMs: number;
  truncated: boolean;
};

/** The code could not be run at all. The message is written for learners. */
export class RunError extends Error {}

const UNEXPECTED = "Something went wrong on the server. Try again in a moment.";

export async function runCode(files: SourceFile[]): Promise<RunResult> {
  let response: Response;
  try {
    response = await fetch("/api/runs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ files }),
    });
  } catch {
    throw new RunError("Can't reach the server. Check your connection and try again.");
  }
  if (!response.ok) throw new RunError(await explain(response));
  try {
    return (await response.json()) as RunResult;
  } catch {
    throw new RunError(UNEXPECTED);
  }
}

async function explain(response: Response): Promise<string> {
  switch (response.status) {
    case 400:
      return (await detailOf(response)) ?? "This code couldn't be run. Check your file names.";
    case 413:
      return "Your code is too large to run. The limit is 64 KB in total.";
    case 429:
      return "You've run code too many times in a row. Wait a few seconds and try again.";
    case 503:
      return "The server is busy. Your code is safe, so try again in a moment.";
    default:
      return UNEXPECTED;
  }
}

async function detailOf(response: Response): Promise<string | undefined> {
  try {
    const body: unknown = await response.json();
    return body && typeof body === "object" && "detail" in body ? String(body.detail) : undefined;
  } catch {
    return undefined;
  }
}
