import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Logo } from "@/components/Logo";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { REPOSITORY_URL } from "@/lib/links";
import type { NextLesson } from "@/features/progress/nextLesson";
import { Refactoring } from "./Refactoring";

const invitation: Record<NextLesson["reason"], string> = { start: "Start with", continue: "Continue with", next: "Next up:" };
const primary =
  "inline-flex min-h-13 items-center gap-2.5 rounded-md bg-amber px-6 py-3 text-lg font-semibold text-ink press hover:bg-white";
const link = "underline-offset-4 hover:text-white hover:underline";

export function Hero({ next }: { next: NextLesson | undefined }) {
  return (
    <div className="border-b border-editor-line bg-editor-deep text-on-dark dark-area">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <span className="flex items-center gap-3 text-lg font-semibold text-white [word-spacing:0.08em]">
          <Logo className="size-8" />
          <span className="hidden sm:inline">Learn Design Patterns <span className="font-normal text-on-dark-muted">with Java</span></span>
        </span>
        <nav aria-label="Main" className="ml-auto flex gap-4 text-sm font-medium sm:gap-6">
          <a href="#patterns" className={link}>Patterns</a>
          <Link to="/practice" className={link}>Practice</Link>
          <a href="#questions" className={`${link} max-[22.5rem]:hidden`}>Questions</a>
          {/* Small phones have no room for it. The footer has the same link. */}
          <a href={REPOSITORY_URL} className={`${link} max-sm:hidden`}>GitHub</a>
        </nav>
        <ThemeSwitch className="-mr-2" />
      </header>
      <div className="mx-auto grid max-w-6xl items-center gap-x-14 gap-y-12 px-6 pt-8 pb-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-10 lg:pb-20">
        <div>
          <h1 className="arrive text-[clamp(2.6rem,4.8vw,3.9rem)] leading-none font-semibold tracking-[-0.04em] text-balance text-white">
            Learn design patterns by fixing <span className="squiggle whitespace-nowrap">messy Java</span>
          </h1>
          <p className="arrive mt-7 max-w-md text-lg leading-relaxed text-on-dark-muted">
            Messy code works fine, until something has to change. Take it apart in your browser, and see what each
            pattern does for you.
          </p>
          <div className="arrive mt-8">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              {next ? (
                <Link to={`/patterns/${next.id}`} className={primary}>
                  {invitation[next.reason]} {next.pattern.title}{next.number > 1 && `, example ${next.number}`} <ArrowRight aria-hidden className="arrow size-5" />
                </Link>
              ) : (
                <a href="#patterns" className={primary}>Look back at the patterns</a>
              )}
              {next && <a href="#patterns" className="text-lg font-medium text-white underline underline-offset-4 hover:decoration-2">See all 22</a>}
            </div>
            <p className="mt-4 text-sm text-on-dark-muted">
              {next ? "Free, with no account." : "You've finished all of them. Well done!"}
            </p>
          </div>
        </div>
        <Refactoring />
      </div>
    </div>
  );
}
