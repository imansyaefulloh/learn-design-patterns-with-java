import { Search } from "lucide-react";
import { useRef, useState } from "react";
import { PatternCard } from "@/components/PatternCard";
import { categories, patterns, type Category, type Pattern } from "@/features/lesson/patterns";
import type { PatternProgress } from "@/features/progress/patternProgress";

type ProgressByPattern = ReadonlyMap<string, PatternProgress>;

const NONE: PatternProgress = { done: 0, started: 0, total: 0 };

const fill: Record<Category, string> = { creational: "bg-creational", structural: "bg-structural", behavioral: "bg-behavioral" };
const text: Record<Category, string> = { creational: "text-creational", structural: "text-structural", behavioral: "text-behavioral" };

export function PatternLibrary({ progress }: { progress: ProgressByPattern }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const wanted = query.trim().toLowerCase();
  const found = patterns.filter(({ title, summary }) => `${title} ${summary}`.toLowerCase().includes(wanted));

  return (
    <section id="patterns" aria-labelledby="patterns-title" className="mx-auto max-w-6xl scroll-mt-6 px-6 py-16 lg:py-24">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h2 id="patterns-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">All 22 patterns</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">Take them in any order. Each one has a 15 to 30 minute lesson, and two more examples for practice.</p>
        </div>
        <label className="relative block w-full sm:w-80">
          <span className="sr-only">Search patterns</span>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try “undo” or “wrap”"
            className="h-11 w-full rounded-md border border-input bg-card pr-3 pl-9 placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <Progress progress={progress} />
      <p role="status" className="sr-only">
        {wanted && `${found.length} ${found.length === 1 ? "pattern" : "patterns"} found`}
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
        <Group key={category.id} category={category} members={found.filter((pattern) => pattern.category === category.id)} progress={progress} />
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
                <span key={index} style={{ width: `${100 / total}%` }} className={`${fill[category]} ${index < done ? "" : "opacity-40"}`} />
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
};

function Group({ category, members, progress }: GroupProps) {
  if (members.length === 0) return null;
  return (
    <section aria-labelledby={category.id} className="mt-12 grid gap-x-10 gap-y-4 border-t pt-8 lg:grid-cols-[14rem_1fr]">
      <div>
        <h3 id={category.id} className={`text-xl font-semibold ${text[category.id]}`}>{category.title}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{category.summary}</p>
      </div>
      <ul className="-mx-3 grid gap-x-6 gap-y-2 md:grid-cols-2 lg:-mt-3">
        {members.map((pattern) => (
          <PatternCard key={pattern.slug} pattern={pattern} progress={progress.get(pattern.slug) ?? NONE} />
        ))}
      </ul>
    </section>
  );
}
