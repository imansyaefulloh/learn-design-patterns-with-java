import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Logo } from "@/components/Logo";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { REPOSITORY_URL } from "@/lib/links";
import type { NextLesson } from "@/features/progress/nextLesson";
import { LessonWindow } from "./LessonWindow";

const invitation: Record<NextLesson["reason"], string> = { start: "Start with", continue: "Continue with", next: "Next up:" };
const primary =
  "inline-flex min-h-13 items-center gap-2.5 rounded-md bg-amber px-6 py-3 text-lg font-semibold text-ink press hover:bg-white";
const link = "underline-offset-4 hover:text-white hover:underline";

/** Says what the site is for, and shows it: a lesson, with messy code and the fix side by side. */
export function Hero({ next }: { next: NextLesson | undefined }) {
  return (
    <div className="hero overflow-clip text-on-dark dark-area">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-5">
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
      <div className="hero-content mx-auto w-full max-w-6xl px-6 pt-4 pb-12 text-center lg:pt-2 lg:pb-9">
        <div>
          <h1 className="text-[clamp(2.4rem,5.9vw,4.625rem)] leading-none font-semibold tracking-[-0.045em] text-balance text-white">
            <span className="arrive sm:block">Learn design patterns</span>{" "}
            <span className="arrive sm:block">by fixing real Java</span>
          </h1>
          <div className="arrive mt-5 mb-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:mb-6">
            {next ? (
              <Link to={`/patterns/${next.id}`} className={primary}>
                {invitation[next.reason]} {next.pattern.title}{next.number > 1 && `, example ${next.number}`} <ArrowRight aria-hidden className="arrow size-5" />
              </Link>
            ) : (
              <a href="#patterns" className={primary}>Look back at the patterns</a>
            )}
            <p className="text-on-dark-muted sm:text-lg">{next ? "Free, in your browser, no account." : "You've finished all of them. Well done!"}</p>
          </div>
        </div>
        <LessonWindow />
      </div>
    </div>
  );
}
