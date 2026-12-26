import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Logo } from "@/components/Logo";
import { REPOSITORY_URL } from "@/lib/links";
import { HeroDemo } from "./HeroDemo";
import type { NextLesson } from "@/features/progress/nextLesson";

const invitation: Record<NextLesson["reason"], string> = { start: "Start with", continue: "Continue with", next: "Next up:" };
const primary =
  "inline-flex min-h-12 items-center gap-2 rounded-md bg-amber px-5 py-2.5 font-semibold text-primary transition-colors hover:bg-white";

export function Hero({ next }: { next: NextLesson | undefined }) {
  return (
    <div className="bg-editor-deep text-on-dark dark-area">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <span className="flex items-center gap-2.5 font-semibold text-white">
          <Logo /> <span className="hidden sm:inline">Learn Design Patterns with Java</span>
        </span>
        <nav aria-label="Main" className="flex gap-4 text-sm font-medium sm:gap-6">
          <a href="#patterns" className="underline-offset-4 hover:underline">Patterns</a>
          <Link to="/practice" className="underline-offset-4 hover:underline">Practice</Link>
          <a href="#questions" className="underline-offset-4 hover:underline">Questions</a>
          {/* Small phones have no room for it. The footer has the same link. */}
          <a href={REPOSITORY_URL} className="underline-offset-4 hover:underline max-sm:hidden">GitHub</a>
        </nav>
      </header>
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-10 pb-16 lg:grid-cols-[5fr_6fr] lg:pt-12 lg:pb-20">
        <div>
          <h1 className="text-5xl leading-[1.02] font-semibold tracking-[-0.035em] text-balance text-white sm:text-6xl">
            Learn design patterns by fixing messy Java
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-on-dark-muted">
            Every lesson starts with code that works but is painful to change. Improve it, run it, and see what the
            pattern does for you.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            {next ? (
              <Link to={`/patterns/${next.id}`} className={primary}>
                {invitation[next.reason]} {next.pattern.title}{next.number > 1 && `, example ${next.number}`} <ArrowRight aria-hidden className="size-4" />
              </Link>
            ) : (
              <a href="#patterns" className={primary}>Look back at the patterns</a>
            )}
            {next && <a href="#patterns" className="font-medium underline underline-offset-4 hover:text-white">See all 22</a>}
          </div>
          <p className="mt-6 text-sm text-on-dark-muted">
            {next ? "Free, with no account. You only need to know classes and interfaces." : "You've finished all of them. Well done!"}
          </p>
        </div>
        <HeroDemo />
      </div>
    </div>
  );
}
