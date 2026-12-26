import { patterns, type Pattern } from "@/features/lesson/patterns";
import { isDone, isStarted, readProgress } from "@/features/progress/progressStore";

export type NextLesson = { reason: "start" | "continue" | "next"; pattern: Pattern };

const FIRST = "strategy";

/** The lesson to offer first: an unfinished one, or the next in line. Undefined when all are done. */
export function nextLesson(available: ReadonlySet<string>): NextLesson | undefined {
  const open = patterns.filter(({ slug }) => available.has(slug) && !isDone(slug));
  const changedAt = (pattern: Pattern) => readProgress(pattern.slug)?.updatedAt ?? "";
  const latest = open
    .filter(({ slug }) => isStarted(slug))
    .toSorted((a, b) => changedAt(b).localeCompare(changedAt(a)))[0];
  if (latest) return { reason: "continue", pattern: latest };

  const pattern = open.find(({ slug }) => slug === FIRST) ?? open[0];
  if (!pattern) return undefined;
  return { reason: patterns.some(({ slug }) => isDone(slug)) ? "next" : "start", pattern };
}
