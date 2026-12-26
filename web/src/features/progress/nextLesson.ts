import { patterns, type Pattern } from "@/features/lesson/patterns";
import { isDone, isStarted, readProgress } from "@/features/progress/progressStore";

export type NextLesson = {
  reason: "start" | "continue" | "next";
  pattern: Pattern;
  /** The example to open, and its place among the pattern's examples. 1 is the pattern's own lesson. */
  id: string;
  number: number;
};

const FIRST = "strategy";

/** What to offer first: the unfinished example changed last, then a new pattern, then extra examples. Undefined when all are done. */
export function nextLesson(examplesOf: (slug: string) => { id: string }[]): NextLesson | undefined {
  const all = patterns.flatMap((pattern) => examplesOf(pattern.slug).map(({ id }, index) => ({ pattern, id, number: index + 1 })));
  const open = all.filter(({ id }) => !isDone(id));
  const changedAt = (id: string) => readProgress(id)?.updatedAt ?? "";
  const latest = open.filter(({ id }) => isStarted(id)).toSorted((a, b) => changedAt(b.id).localeCompare(changedAt(a.id)))[0];
  if (latest) return { reason: "continue", ...latest };

  const next = open.find(({ id }) => id === FIRST) ?? open.find(({ number }) => number === 1) ?? open[0];
  return next && { reason: open.length < all.length ? "next" : "start", ...next };
}

/** The next unfinished lesson after this one, starting again from the top if needed. */
export function lessonAfter(slug: string, available: ReadonlySet<string>): Pattern | undefined {
  const index = patterns.findIndex((pattern) => pattern.slug === slug);
  return [...patterns.slice(index + 1), ...patterns.slice(0, index)].find(
    (pattern) => available.has(pattern.slug) && !isDone(pattern.slug),
  );
}
