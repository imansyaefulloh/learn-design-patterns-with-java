import { Search } from "lucide-react";
import { useRef, useState, type CSSProperties } from "react";
import { PatternCard } from "@/components/PatternCard";
import { PatternGlyph } from "@/components/PatternGlyph";
import { categories, patterns, type Category, type Pattern } from "@/features/lesson/patterns";
import { animateChange } from "@/lib/crossFade";
import type { PatternProgress } from "@/features/progress/patternProgress";
import { problems, type Problem } from "./problems";

type ProgressByPattern = ReadonlyMap<string, PatternProgress>;

const NONE: PatternProgress = { done: 0, started: 0, total: 0 };

const bar: Record<Category, string> = { creational: "bg-creational", structural: "bg-structural", behavioral: "bg-behavioral" };
const fill: Record<Category, string> = { creational: "bg-creational-fill", structural: "bg-structural-fill", behavioral: "bg-behavioral-fill" };
// With these widths, every group fills its last row: 5 + 3, 7 + 1 and 10 + 2 tiles.
const width: Record<Category, string> = { creational: "lg:col-span-3", structural: "", behavioral: "sm:col-span-2" };
// Large drawings for the tiles that are wider than one.
const drawings: Record<Category, string[]> = { creational: ["abstract-factory", "prototype"], structural: [], behavioral: ["mediator"] };

export function PatternLibrary({ progress }: { progress: ProgressByPattern }) {
  const [query, setQuery] = useState("");
  const [problem, setProblem] = useState<Problem>();
  const input = useRef<HTMLInputElement>(null);
  const wanted = query.trim().toLowerCase();
  const found = patterns.filter(({ slug, title, summary }) =>
    problem ? problem.fits.includes(slug) : `${title} ${summary}`.toLowerCase().includes(wanted),
  );

  function choose(chosen: Problem) {
    animateChange("sort", () => {
      setQuery("");
      setProblem(chosen === problem ? undefined : chosen);
    });
  }

  return (
    <section id="patterns" aria-labelledby="patterns-title" className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
      <div className="reveal flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h2 id="patterns-title" className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">All 22 patterns</h2>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">Take them in any order. Each one has a 15 to 30 minute lesson, and two more examples for practice.</p>
        </div>
        <label className="relative block w-full sm:w-80">
          <span className="sr-only">Search patterns</span>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(event) => {
              setProblem(undefined);
              setQuery(event.target.value);
            }}
            placeholder="Try “undo” or “wrap”"
            className="h-11 w-full rounded-md border border-input bg-card pr-3 pl-9 placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <fieldset className="reveal mt-10">
        <legend className="text-lg font-semibold">What's bothering you about your code?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {problems.map((candidate) => (
            <button
              key={candidate.name}
              type="button"
              aria-pressed={candidate === problem}
              onClick={() => choose(candidate)}
              className="min-h-11 rounded-full border border-input bg-card px-4 py-1.5 text-left font-medium press hover:border-foreground aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {candidate.name}
            </button>
          ))}
        </div>
        {/* On wide screens, every answer fits on one line, so the tiles below stay in place. */}
        <p key={problem?.name} className="code-swap mt-5 text-lg leading-relaxed">
          {problem ? (
            <>
              {problem.which}{" "}
              <button type="button" onClick={() => choose(problem)} className="font-semibold underline underline-offset-4 hover:decoration-2">Show all 22</button>
            </>
          ) : (
            <span className="text-muted-foreground">Pick one to see which patterns help.</span>
          )}
        </p>
      </fieldset>

      <Progress progress={progress} />
      <p role="status" className="sr-only">
        {(wanted || problem) && `${found.length} ${found.length === 1 ? "pattern" : "patterns"} found`}
      </p>

      {found.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-lg font-semibold">No pattern matches “{query.trim()}”</p>
          <p className="mt-1 text-muted-foreground">Try a word for what you want to do, such as “copy” or “share”.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              input.current?.focus();
            }}
            className="mt-5 h-10 rounded-md border border-input bg-card px-4 font-medium hover:border-foreground"
          >
            Show all patterns
          </button>
        </div>
      )}

      {categories.map((category) => (
        <Group key={category.id} category={category} members={found.filter((pattern) => pattern.category === category.id)} progress={progress} plays={problem !== undefined} />
      ))}
    </section>
  );
}

/** One segment per pattern, in the color of its category, filled as its examples are finished. */
function Progress({ progress }: { progress: ProgressByPattern }) {
  const all = [...progress.values()];
  const done = all.reduce((sum, pattern) => sum + pattern.done, 0);
  const total = all.reduce((sum, pattern) => sum + pattern.total, 0);
  const begun = all.filter((pattern) => pattern.done > 0).length;
  return (
    <div className="mt-10">
      <div aria-hidden className="flex gap-1">
        {patterns.map(({ slug, category }) => {
          const { done, started, total } = progress.get(slug) ?? NONE;
          return (
            <span key={slug} className="flex h-2 flex-1 overflow-hidden rounded-sm bg-border">
              {Array.from({ length: done + started }, (_, index) => (
                <span key={index} style={{ width: `${100 / total}%` }} className={`${bar[category]} ${index < done ? "" : "opacity-40"}`} />
              ))}
            </span>
          );
        })}
      </div>
      <p className="mt-2.5 text-sm font-medium">
        {done} of {total} examples done{begun > 0 && `, in ${begun} of ${patterns.length} patterns`}
      </p>
    </div>
  );
}

type GroupProps = {
  category: (typeof categories)[number];
  members: Pattern[];
  progress: ProgressByPattern;
  plays: boolean;
};

function Group({ category, members, progress, plays }: GroupProps) {
  if (members.length === 0) return null;
  return (
    <section aria-labelledby={category.id} className="mt-8 grid gap-px overflow-clip rounded-xl border bg-card sm:grid-cols-2 lg:grid-cols-4">
      <div style={{ "--name": `banner-${category.id}` } as CSSProperties} className={`sorted relative flex flex-col justify-end gap-2 overflow-clip p-5 text-white sm:min-h-60 ${fill[category.id]} ${width[category.id]}`}>
        <div aria-hidden className="drift absolute inset-y-0 right-6 hidden items-center gap-10 lg:flex">
          {drawings[category.id].map((slug) => <PatternGlyph key={slug} slug={slug} className="size-44 opacity-45" />)}
        </div>
        <h3 id={category.id} className="relative text-3xl font-semibold tracking-tight">{category.title}</h3>
        <p className="relative max-w-56 leading-snug max-sm:max-w-xs">{category.summary}</p>
      </div>
      <ul className="contents">
        {members.map((pattern) => (
          <PatternCard key={pattern.slug} pattern={pattern} progress={progress.get(pattern.slug) ?? NONE} plays={plays} />
        ))}
      </ul>
    </section>
  );
}
