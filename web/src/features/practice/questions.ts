import { findPattern } from "@/features/lesson/patterns";
import list from "../../../../content/practice/questions.json";

export type Choice = {
  /** A pattern's address, or "none". */
  pattern: string;
  why: string;
  /** Not the best answer, but one that somebody could well defend. */
  alsoFits?: boolean;
};

export type Question = {
  id: string;
  /** What is about to happen to the code. */
  change: string;
  answer: string;
  choices: Choice[];
  code: string;
};

const sources = import.meta.glob<string>("../../../../content/practice/*/Shown.java", {
  query: "?raw",
  import: "default",
  eager: true,
});

export const NONE = "none";

export const titleOf = (pattern: string) => findPattern(pattern)?.title ?? "No pattern needed";

/** Alphabetical, so the position gives nothing away. "No pattern needed" comes last. */
const inOrder = (a: Choice, b: Choice) =>
  Number(a.pattern === NONE) - Number(b.pattern === NONE) || titleOf(a.pattern).localeCompare(titleOf(b.pattern));

export const questions: Question[] = list.map((question) => ({
  ...question,
  choices: (question.choices as Choice[]).toSorted(inOrder),
  code: (sources[`../../../../content/practice/${question.id}/Shown.java`] ?? "").trimEnd(),
}));
