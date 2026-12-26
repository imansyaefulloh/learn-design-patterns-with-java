import type { MDXContent } from "mdx/types";
import titles from "../../../../content/examples.json";

export type SourceFile = { name: string; content: string };

/** The first example is the pattern's lesson, such as "observer". The others are extra practice, such as "observer/2". */
export type Example = { id: string; title: string };

export type Lesson = {
  /** The example's address, folder and storage key. */
  id: string;
  /** The pattern it belongs to. */
  slug: string;
  /** Raised when the starter code changes in a way learners should know about. */
  version: number;
  Explanation: MDXContent;
  /** Only for the pattern's own lesson. */
  diagramUrl?: string;
  darkDiagramUrl?: string;
  /** What the solution prints. */
  expectedOutput: string;
  starter: SourceFile[];
  solution: SourceFile[];
};

type LessonModule = { default: MDXContent; version: number };

const explanations = import.meta.glob<LessonModule>("../../../../content/patterns/{*,*/*}/lesson.mdx");
const diagrams = import.meta.glob<string>("../../../../content/patterns/*/{diagram,diagram-dark}.svg", {
  query: "?url",
  import: "default",
});
const sources = import.meta.glob<string>("../../../../content/patterns/{*,*/*}/{starter,solution}/*.java", {
  query: "?raw",
  import: "default",
});

const outputs = import.meta.glob<string>("../../../../content/patterns/{*,*/*}/expected-output.txt", {
  query: "?raw",
  import: "default",
});

const folder = (id: string) => `../../../../content/patterns/${id}/`;

export const availableSlugs: ReadonlySet<string> = new Set(
  Object.keys(titles).filter((slug) => `${folder(slug)}lesson.mdx` in explanations),
);

export function examplesOf(slug: string): Example[] {
  const own = Object.hasOwn(titles, slug) ? titles[slug as keyof typeof titles] : [];
  return own
    .map((title, index) => ({ id: index === 0 ? slug : `${slug}/${index + 1}`, title }))
    .filter(({ id }) => `${folder(id)}lesson.mdx` in explanations);
}

export async function loadLesson(id: string): Promise<Lesson> {
  const loadExplanation = explanations[`${folder(id)}lesson.mdx`];
  const loadOutput = outputs[`${folder(id)}expected-output.txt`];
  if (!loadExplanation || !loadOutput) throw new Error(`Lesson "${id}" is not available`);

  const [explanation, diagramUrl, darkDiagramUrl, expectedOutput, starter, solution] = await Promise.all([
    loadExplanation(),
    diagrams[`${folder(id)}diagram.svg`]?.(),
    diagrams[`${folder(id)}diagram-dark.svg`]?.(),
    loadOutput(),
    loadFiles(`${folder(id)}starter/`),
    loadFiles(`${folder(id)}solution/`),
  ]);
  return {
    id,
    slug: id.split("/")[0] ?? id,
    version: explanation.version,
    Explanation: explanation.default,
    diagramUrl,
    darkDiagramUrl,
    expectedOutput,
    starter,
    solution,
  };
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
