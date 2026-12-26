import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Logo } from "@/components/Logo";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import { REPOSITORY_URL } from "@/lib/links";
import type { NextLesson } from "@/features/progress/nextLesson";
import { SideBySide } from "./SideBySide";

const invitation: Record<NextLesson["reason"], string> = { start: "Start with", continue: "Continue with", next: "Next up:" };
const primary =
  "fixes inline-flex min-h-13 items-center gap-2.5 rounded-md bg-amber px-6 py-3 text-lg font-semibold text-ink press hover:bg-white";
const link = "underline-offset-4 hover:text-white hover:underline";
// The same columns as the code below.
const halves = "lg:grid lg:grid-cols-2 lg:gap-x-24 xl:gap-x-32";

/** Split in two: the messy half is warm, the fixed half is cool, and takes over when the Hero scrolls away. */
export function Hero({ next }: { next: NextLesson | undefined }) {
  return (
    <div className="hero relative isolate overflow-x-clip bg-half-messy text-on-dark dark-area">
      <div aria-hidden className="hero-fixed absolute inset-0 -z-10 bg-half-fixed max-lg:hidden" />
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
      <div className="mx-auto max-w-6xl px-6 pt-6 lg:pb-16">
        <h1 className={`${halves} text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] font-semibold tracking-[-0.05em] text-white`}>
          <span className="arrive block">From <span className="lg:block"><Messy>messy Java</Messy></span></span>{" "}
          <span className="arrive block lg:pl-5">to design <span className="lg:block">patterns</span></span>
        </h1>
        <div className={`${halves} mt-8 items-center`}>
          <p className="max-w-lg text-lg leading-snug text-on-dark-muted">
            The code below works fine, until something has to change. Learn all 22 patterns by fixing code like it.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 max-lg:mt-6 lg:pl-5">
            {next ? (
              <Link to={`/patterns/${next.id}`} className={primary}>
                {invitation[next.reason]} {next.pattern.title}{next.number > 1 && `, example ${next.number}`} <ArrowRight aria-hidden className="arrow size-5" />
              </Link>
            ) : (
              <a href="#patterns" className={primary}>Look back at the patterns</a>
            )}
            <p className="text-sm text-on-dark-muted">{next ? "Free, with no account." : "You've finished all of them. Well done!"}</p>
          </div>
        </div>
        <div className="mt-8"><SideBySide /></div>
      </div>
    </div>
  );
}

/** Letters that lost their place. Pointing at them, or at the button that fixes things, puts them back. */
function Messy({ children }: { children: string }) {
  return (
    <span className="squiggle messy whitespace-nowrap max-lg:mb-[0.14em]">
      <span className="sr-only">{children}</span>
      <span aria-hidden>{[...children].map((letter, index) => (letter === " " ? " " : <span key={index} className="letter">{letter}</span>))}</span>
    </span>
  );
}
