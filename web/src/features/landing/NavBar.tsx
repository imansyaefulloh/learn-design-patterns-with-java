import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Link } from "react-router";
import { Logo } from "@/components/Logo";
import { ThemeSwitch } from "@/components/ThemeSwitch";
import type { NextLesson } from "@/features/progress/nextLesson";
import { REPOSITORY_URL } from "@/lib/links";

const invitation: Record<NextLesson["reason"], string> = { start: "Start learning", continue: "Continue learning", next: "Next lesson" };
const sections = ["patterns", "questions"];

/** The top of the home page. It's part of the Hero at first, and a slim bar that stays while scrolling. */
export function NavBar({ next }: { next: NextLesson | undefined }) {
  const top = useRef<HTMLSpanElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [current, setCurrent] = useState<string>();
  const [startIsGone, setStartIsGone] = useState(false);

  useEffect(() => {
    const atTop = new IntersectionObserver((entries) => entries.forEach((entry) => setScrolled(!entry.isIntersecting)));
    if (top.current) atTop.observe(top.current);

    // A section is the current one while it's at a line in the upper half of the screen.
    const reading = new IntersectionObserver(
      (entries) => entries.forEach(({ target, isIntersecting }) => setCurrent((before) => (isIntersecting ? target.id : before === target.id ? undefined : before))),
      { rootMargin: "-35% 0px -65%" },
    );
    for (const id of sections) {
      const section = document.getElementById(id);
      if (section) reading.observe(section);
    }

    // Only one invitation at a time: this one, or the one in the Hero.
    const start = document.getElementById("start");
    const invited = new IntersectionObserver((entries) => entries.forEach((entry) => setStartIsGone(!entry.isIntersecting && entry.boundingClientRect.top < 0)), { rootMargin: "-56px 0px 0px" });
    if (start) invited.observe(start);

    return () => [atTop, reading, invited].forEach((observer) => observer.disconnect());
  }, []);

  // The browser's own jump to #top is sometimes cut short when it's smooth.
  function toTop(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    window.scrollTo({ top: 0 });
  }

  const to = (id: string) => ({ href: `#${id}`, "aria-current": current === id || undefined });
  return (
    <>
      <span ref={top} aria-hidden className="absolute top-0 h-2 w-px" />
      <header data-scrolled={scrolled} className="navbar text-on-dark dark-area">
        <div className="navbar-bar">
          <div className="navbar-row">
            <a href="#top" onClick={toTop} className="mr-auto -ml-2 flex min-h-11 items-center gap-3 rounded-md px-2 text-lg font-semibold whitespace-nowrap text-white [word-spacing:0.08em]">
              <Logo className="size-8 shrink-0" />
              <span className="max-sm:sr-only">Learn Design Patterns <span className="font-normal text-on-dark-muted">with Java</span></span>
            </a>
            {/* Left of the links, so that they stay under the mouse when it comes in. */}
            {next && (
              <div data-shown={startIsGone} style={{ visibility: startIsGone ? "visible" : "hidden" }} className="navbar-start max-lg:hidden">
                <div>
                  <Link to={`/patterns/${next.id}`} className="m-1 mr-4 inline-flex h-9 items-center rounded-md bg-amber px-4 text-sm font-semibold whitespace-nowrap text-ink press hover:bg-white">
                    {invitation[next.reason]}
                  </Link>
                </div>
              </div>
            )}
            <nav aria-label="Main" className="flex gap-0.5 text-sm font-medium sm:gap-2">
              <a {...to("patterns")} className="navbar-link">Patterns</a>
              <Link to="/practice" className="navbar-link">Practice</Link>
              <a {...to("questions")} className="navbar-link max-[22.5rem]:hidden">Questions</a>
              {/* Small phones have no room for it. The footer has the same link. */}
              <a href={REPOSITORY_URL} className="navbar-link max-sm:hidden">GitHub</a>
            </nav>
            <ThemeSwitch className="-mr-2 ml-1 sm:ml-3" />
          </div>
        </div>
      </header>
    </>
  );
}
