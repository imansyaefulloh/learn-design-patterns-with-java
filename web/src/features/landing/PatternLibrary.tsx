import { Search } from "lucide-react";
import { useRef, useState } from "react";
import { PatternCard } from "@/components/PatternCard";
import { PatternGlyph } from "@/components/PatternGlyph";
import { categories, patterns, type Category, type Pattern } from "@/features/lesson/patterns";
import type { PatternProgress } from "@/features/progress/patternProgress";

type ProgressByPattern = ReadonlyMap<string, PatternProgress>;

const NONE: PatternProgress = { done: 0, started: 0, total: 0 };

const text: Record<Category, string> = { creational: "text-creational", structural: "text-structural", behavioral: "text-behavioral" };
const fill: Record<Category, string> = { creational: "bg-creational-fill", structural: "bg-structural-fill", behavioral: "bg-behavioral-fill" };
// With these widths, every group fills its last row: 5 + 3, 7 + 1 and 10 + 2 tiles.
const width: Record<Category, string> = { creational: "lg:col-span-3", structural: "", behavioral: "sm:col-span-2" };
// Large drawings for the tiles that are wider than one.
const drawings: Record<Category, string[]> = { creational: ["abstract-factory", "prototype"], structural: [], behavioral: ["mediator"] };

export function PatternLibrary({ progress }: { progress: ProgressByPattern }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const wanted = query.trim().toLowerCase();
  const found = patterns.filter(({ title, summary }) => `${title} ${summary}`.toLowerCase().includes(wanted));

  const all = [...progress.values()];
  const { done, total } = sum(all);
  const begun = all.filter((pattern) => pattern.done > 0).length;

  return (
    <section id="patterns" aria-labelledby="patterns-title" className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
      <div className="reveal flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <div>
          <h2 id="patterns-title" className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] sm:text-5xl">All 22 patterns</h2>
          <p className="mt-3 text-lg text-muted-foreground">
            {done > 0 ? `${done} of ${total} examples done, in ${begun} of ${patterns.length} patterns` : "Take them in any order. A lesson takes 15 to 30 minutes."}
          </p>
        </div>
        <label className="relative block w-full sm:w-80">
          <span className="sr-only">Search patterns</span>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try “undo” or “wrap”"
            className="h-13 w-full rounded-lg border border-input bg-card pr-4 pl-12 text-lg placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <ul className="reveal mt-10 grid grid-cols-3 gap-3 sm:gap-6 lg:grid-cols-[5fr_7fr_10fr]">
        {categories.map((category) => (
          <CategoryLink key={category.id} category={category} progress={progress} isShown={found.some((pattern) => pattern.category === category.id)} />
        ))}
      </ul>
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

const sum = (all: PatternProgress[]) => ({
  done: all.reduce((count, pattern) => count + pattern.done, 0),
  total: all.reduce((count, pattern) => count + pattern.total, 0),
});

type CategoryLinkProps = { category: (typeof categories)[number]; progress: ProgressByPattern; /** Whether the search left any of its patterns. */ isShown: boolean };

/** Leads to a category, and shows what is done there: one segment per pattern, filled as its examples are finished. */
function CategoryLink({ category: { id, title }, progress, isShown }: CategoryLinkProps) {
  const members = patterns.filter(({ category }) => category === id).map(({ slug }) => ({ slug, ...(progress.get(slug) ?? NONE) }));
  const { done, total } = sum(members);
  const content = (
    <>
      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-semibold sm:text-lg">{title}</span>{" "}
        <span className="text-sm text-muted-foreground">{done > 0 ? `${done} of ${total} done` : `${members.length} patterns`}</span>
      </span>
      <span aria-hidden className="mt-2.5 flex gap-0.5 sm:gap-1">
        {members.map(({ slug, done, started, total }) => (
          <span key={slug} className={`relative flex h-2 flex-1 overflow-clip rounded-xs transition-[height,margin] duration-200 group-hover:-mt-1 group-hover:h-3 ${text[id]}`}>
            <span className="absolute inset-0 bg-current opacity-25" />
            {Array.from({ length: done + started }, (_, index) => (
              <span key={index} style={{ width: `${100 / total}%` }} className={`relative bg-current ${index < done ? "" : "opacity-50"}`} />
            ))}
          </span>
        ))}
      </span>
    </>
  );
  return (
    <li className="min-w-0">
      {isShown ? <a href={`#${id}`} className="group flex h-full flex-col justify-between rounded-sm py-2">{content}</a> : <div className="flex h-full flex-col justify-between py-2 opacity-60">{content}</div>}
    </li>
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
    <section id={category.id} aria-labelledby={`${category.id}-title`} className="mt-8 scroll-mt-6 grid gap-px overflow-clip rounded-xl border bg-card sm:grid-cols-2 lg:grid-cols-4">
      <div className={`relative flex flex-col justify-end gap-2 overflow-clip p-5 text-white sm:min-h-52 ${fill[category.id]} ${width[category.id]}`}>
        <div aria-hidden className="drift absolute inset-y-0 right-6 hidden items-center gap-10 lg:flex">
          {drawings[category.id].map((slug) => <PatternGlyph key={slug} slug={slug} className="size-44 opacity-45" />)}
        </div>
        <h3 id={`${category.id}-title`} className="relative text-2xl font-semibold tracking-tight">{category.title}</h3>
        <p className="relative max-w-56 leading-snug max-sm:max-w-xs">{category.summary}</p>
      </div>
      <ul className="contents">
        {members.map((pattern) => (
          <PatternCard key={pattern.slug} pattern={pattern} progress={progress.get(pattern.slug) ?? NONE} />
        ))}
      </ul>
    </section>
  );
}
