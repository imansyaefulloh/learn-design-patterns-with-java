import type { SourceFile } from "@/features/lesson/lessons";

/** What the browser remembers about one lesson. */
export type Progress = {
  /** Null until the learner changes something, so they always get the latest starter code. */
  files: SourceFile[] | null;
  done: boolean;
  /** Already added to the anonymous total, so marking it again adds nothing. */
  counted?: boolean;
  /** The lesson version these files started from. */
  version: number;
  updatedAt: string;
};

const key = (slug: string) => `ldp:v1:${slug}`;

export function readProgress(slug: string): Progress | undefined {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key(slug)) ?? "null");
    return isProgress(saved) ? saved : undefined;
  } catch {
    // Storage is blocked, or the data is damaged. Either way, start fresh.
    return undefined;
  }
}

/** Returns false when the browser refuses to save. */
export function writeProgress(slug: string, progress: Progress): boolean {
  try {
    localStorage.setItem(key(slug), JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function isDone(slug: string): boolean {
  return readProgress(slug)?.done ?? false;
}

/** True once the learner has changed the code and hasn't finished yet. */
export function isStarted(slug: string): boolean {
  const progress = readProgress(slug);
  return progress !== undefined && progress.files !== null && !progress.done;
}

function isProgress(value: unknown): value is Progress {
  if (typeof value !== "object" || value === null) return false;
  const { files, done, version } = value as Record<string, unknown>;
  return typeof done === "boolean" && typeof version === "number" && (files === null || isFileList(files));
}

function isFileList(value: unknown): value is SourceFile[] {
  return (
    Array.isArray(value) &&
    value.every((file) => typeof file?.name === "string" && typeof file?.content === "string") &&
    value.some((file) => file.name === "Main.java")
  );
}
