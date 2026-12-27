import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import type { NextLesson } from "@/features/progress/nextLesson";
import { LessonWindow } from "./LessonWindow";

const invitation: Record<NextLesson["reason"], string> = { start: "Start with", continue: "Continue with", next: "Next up:" };
const primary =
  "inline-flex min-h-13 items-center gap-2.5 rounded-md bg-amber px-6 py-3 text-lg font-semibold text-ink press hover:bg-white";

/** Says what the site is for, and shows it: a lesson, with messy code and the fix side by side. */
export function Hero({ next }: { next: NextLesson | undefined }) {
  return (
    <div className="hero overflow-clip text-on-dark dark-area">
      <div className="hero-content mx-auto w-full max-w-6xl px-6 pt-4 pb-12 text-center lg:pt-2 lg:pb-9">
        <div>
          <h1 className="text-[clamp(2.4rem,5.9vw,4.625rem)] leading-none font-semibold tracking-[-0.045em] text-balance text-white">
            <span className="arrive sm:block">Learn design patterns</span>{" "}
            <span className="arrive sm:block">by fixing real Java</span>
          </h1>
          <div className="arrive mt-5 mb-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 lg:mb-6">
            {next ? (
              <Link id="start" to={`/patterns/${next.id}`} className={primary}>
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
