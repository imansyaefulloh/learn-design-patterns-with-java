import { isDone, isStarted } from "./progressStore";

/** How far a learner is with one pattern. A total of 0 means that it has no lesson yet. */
export type PatternProgress = { done: number; started: number; total: number };

export function progressOf(examples: { id: string }[]): PatternProgress {
  return {
    done: examples.filter(({ id }) => isDone(id)).length,
    started: examples.filter(({ id }) => isStarted(id)).length,
    total: examples.length,
  };
}
