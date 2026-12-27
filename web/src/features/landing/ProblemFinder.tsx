import { ArrowRight } from "lucide-react";
import { useId, useState } from "react";
import { flushSync } from "react-dom";
import { Link } from "react-router";
import { PatternGlyph } from "@/components/PatternGlyph";
import { findPattern, type Category } from "@/features/lesson/patterns";
import { problems, type Problem } from "./problems";

const fill: Record<Category, string> = { creational: "bg-creational-fill", structural: "bg-structural-fill", behavioral: "bg-behavioral-fill" };

/** For visitors who know what's wrong with their code, but no pattern by name. */
export function ProblemFinder({ hasLesson }: { hasLesson: (slug: string) => boolean }) {
  const [chosen, setChosen] = useState(problems[0]);
  const id = useId();

  function choose(problem: Problem, button: HTMLElement) {
    // On phones, the answer above may close. The page scrolls along, so the row stays under the finger.
    const before = button.getBoundingClientRect().top;
    flushSync(() => setChosen(problem));
    const moved = button.getBoundingClientRect().top - before;
    if (moved !== 0) window.scrollTo({ top: window.scrollY + moved, behavior: "instant" });
  }

  return (
    <section aria-labelledby={`${id}-title`} className="mx-auto max-w-6xl px-6 pt-16 lg:pt-24">
      <h2 id={`${id}-title`} className="reveal max-w-2xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">What's bothering you about your code?</h2>
      <ul className="finder reveal relative mt-10 overflow-clip rounded-xl border bg-card lg:min-h-105">
        {problems.map((problem, index) => {
          const isOpen = problem === chosen;
          const color = fill[findPattern(problem.fits[0]?.slug ?? "")?.category ?? "behavioral"];
          return (
            <li key={problem.name} className="border-b last:border-b-0 lg:w-5/12">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-${index}`}
                onClick={(event) => choose(problem, event.currentTarget)}
                className={`group/row flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3 text-left text-lg leading-snug font-semibold -outline-offset-4 transition-colors duration-200 lg:min-h-[4.375rem] lg:px-6 lg:text-xl ${isOpen ? `${color} dark-area text-white` : "hover:bg-muted"}`}
              >
                {problem.name}
                <ArrowRight aria-hidden className={`size-5 shrink-0 transition-[rotate,translate,opacity] duration-200 ${isOpen ? "max-lg:-rotate-90" : "opacity-50 max-lg:rotate-90 group-hover/row:opacity-100 lg:group-hover/row:translate-x-1"}`} />
              </button>
              <div id={`${id}-${index}`} hidden={!isOpen} className={`${isOpen ? "answer" : ""} dark-area text-white lg:absolute lg:inset-y-0 lg:right-0 lg:w-7/12 ${color}`}>
                {isOpen && <Answer problem={problem} hasLesson={hasLesson} />}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Answer({ problem, hasLesson }: { problem: Problem; hasLesson: (slug: string) => boolean }) {
  const one = problem.fits.length === 1;
  return (
    <div className={`h-full border-white/25 max-lg:border-t ${one ? "" : "grid divide-white/25 max-sm:divide-y sm:grid-cols-2 sm:divide-x"}`}>
      {problem.fits.map(({ slug, when }) => {
        const title = findPattern(slug)?.title;
        return (
          <div key={slug} className="group code-swap relative flex h-full gap-5 p-5 sm:flex-col lg:p-7">
            <PatternGlyph moves slug={slug} className="plays size-16 shrink-0 sm:size-28 lg:size-40" />
            <div className="sm:mt-auto">
              <h3 className="text-2xl font-semibold tracking-tight lg:text-3xl">{title}</h3>
              <p className={`mt-1.5 text-lg leading-snug ${one ? "max-w-sm" : "sm:min-h-[2lh]"}`}>{when}</p>
              {hasLesson(slug) && (
                // All of its half can be pressed.
                <Link to={`/patterns/${slug}`} className="mt-4 inline-flex min-h-6 items-center gap-1.5 font-semibold underline decoration-white/50 underline-offset-4 press group-hover:decoration-white after:absolute after:inset-0">
                  Open the {title} lesson
                </Link>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
