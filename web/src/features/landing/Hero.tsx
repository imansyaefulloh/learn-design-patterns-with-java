import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Logo } from "@/components/Logo";
import { REPOSITORY_URL } from "@/lib/links";
import { ChangeDemo } from "./ChangeDemo";
import type { NextLesson } from "@/features/progress/nextLesson";

const invitation: Record<NextLesson["reason"], string> = { start: "Start with", continue: "Continue with", next: "Next up:" };
const primary =
  "inline-flex min-h-13 items-center gap-2.5 rounded-md bg-primary px-6 py-3 text-lg font-semibold text-primary-foreground press hover:bg-editor-line dark:hover:bg-white";

export function Hero({ next }: { next: NextLesson | undefined }) {
  return (
    // The color ends behind the demo, which connects it to the next section.
    <div className="bg-linear-to-b from-secondary from-[calc(100%-9rem)] to-card to-[calc(100%-9rem)]">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <span className="flex items-center gap-3 text-lg font-semibold [word-spacing:0.08em]">
          <Logo className="size-8" />
          <span className="hidden sm:inline">Learn Design Patterns <span className="font-normal text-muted-foreground">with Java</span></span>
        </span>
        <nav aria-label="Main" className="flex gap-4 text-sm font-medium sm:gap-6">
          <a href="#patterns" className="underline-offset-4 hover:underline">Patterns</a>
          <Link to="/practice" className="underline-offset-4 hover:underline">Practice</Link>
          <a href="#questions" className="underline-offset-4 hover:underline">Questions</a>
          {/* Small phones have no room for it. The footer has the same link. */}
          <a href={REPOSITORY_URL} className="underline-offset-4 hover:underline max-sm:hidden">GitHub</a>
        </nav>
      </header>
      <div className="mx-auto max-w-6xl px-6 pt-8 pb-16 lg:pt-12 lg:pb-20">
        <h1 className="arrive text-[clamp(2.75rem,8.2vw,6rem)] leading-[0.95] font-semibold tracking-[-0.045em] text-balance">
          Learn design patterns by fixing <span className="squiggle whitespace-nowrap">messy Java</span>
        </h1>
        <div className="arrive mt-7 grid items-end gap-x-12 gap-y-7 lg:mt-9 lg:grid-cols-[1fr_auto]">
          <p className="max-w-xl text-xl leading-relaxed text-muted-foreground">
            Messy code works fine, until something has to change. Make one change below, and see what a pattern does for you.
          </p>
          <div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              {next ? (
                <Link to={`/patterns/${next.id}`} className={primary}>
                  {invitation[next.reason]} {next.pattern.title}{next.number > 1 && `, example ${next.number}`} <ArrowRight aria-hidden className="arrow size-5" />
                </Link>
              ) : (
                <a href="#patterns" className={primary}>Look back at the patterns</a>
              )}
              {next && <a href="#patterns" className="text-lg font-medium underline underline-offset-4 hover:decoration-2">See all 22</a>}
            </div>
            <p className="mt-3 text-sm font-medium">
              {next ? "Free, with no account." : "You've finished all of them. Well done!"}
            </p>
          </div>
        </div>
        <div className="arrive mt-12 lg:mt-14"><ChangeDemo /></div>
      </div>
    </div>
  );
}
