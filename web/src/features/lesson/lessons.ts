import type { MDXContent } from "mdx/types";

export type SourceFile = { name: string; content: string };

export type Lesson = {
  slug: string;
  /** Raised when the starter code changes in a way learners should know about. */
  version: number;
  Explanation: MDXContent;
  diagramUrl: string;
  starter: SourceFile[];
  solution: SourceFile[];
};

type LessonModule = { default: MDXContent; version: number };

const explanations = import.meta.glob<LessonModule>("../../../../content/patterns/*/lesson.mdx");
const diagrams = import.meta.glob<string>("../../../../content/patterns/*/diagram.svg", {
  query: "?url",
  import: "default",
});
const sources = import.meta.glob<string>("../../../../content/patterns/*/{starter,solution}/*.java", {
  query: "?raw",
  import: "default",
});

const folder = (slug: string) => `../../../../content/patterns/${slug}/`;

export const availableSlugs: ReadonlySet<string> = new Set(
  Object.keys(explanations).map((path) => path.split("/").at(-2) ?? ""),
);

export async function loadLesson(slug: string): Promise<Lesson> {
  const loadExplanation = explanations[`${folder(slug)}lesson.mdx`];
  const loadDiagram = diagrams[`${folder(slug)}diagram.svg`];
  if (!loadExplanation || !loadDiagram) throw new Error(`Lesson "${slug}" is not available`);

  const [explanation, diagramUrl, starter, solution] = await Promise.all([
    loadExplanation(),
    loadDiagram(),
    loadFiles(`${folder(slug)}starter/`),
    loadFiles(`${folder(slug)}solution/`),
  ]);
  return { slug, version: explanation.version, Explanation: explanation.default, diagramUrl, starter, solution };
}

export function sortFiles(files: SourceFile[]): SourceFile[] {
  const rank = (file: SourceFile) => (file.name === "Main.java" ? 0 : 1);
  return files.toSorted((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}

async function loadFiles(prefix: string): Promise<SourceFile[]> {
  const matching = Object.entries(sources).filter(([path]) => path.startsWith(prefix));
  return sortFiles(
    await Promise.all(
      matching.map(async ([path, load]) => ({ name: path.slice(prefix.length), content: await load() })),
    ),
  );
}
