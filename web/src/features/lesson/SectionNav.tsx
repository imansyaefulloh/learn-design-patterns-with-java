import { useEffect, useState, type MouseEvent, type RefObject } from "react";

type Section = { heading: string; label: string };

const withId = (section: Section) => ({ ...section, id: sectionId(section.heading) });

/** Every pattern's own lesson has these headings, in this order. */
export const lessonSections = [
  { heading: "Problem", label: "Problem" },
  { heading: "Pattern idea", label: "Idea" },
  { heading: "Your task", label: "Your task" },
  { heading: "What changed", label: "What changed" },
  { heading: "When to use it, and when not to", label: "When to use it" },
].map(withId);

/** Extra examples are shorter, because the idea was explained in the lesson. */
export const exampleSections = [
  { heading: "Problem", label: "Problem" },
  { heading: "How the pattern fits", label: "How it fits" },
  { heading: "Your task", label: "Your task" },
  { heading: "What changed", label: "What changed" },
].map(withId);

export function sectionId(heading: string): string {
  return heading.toLowerCase().replaceAll(/[^a-z]+/g, "-");
}

/** Distance from the top of the pane at which a heading counts as reached. */
const REACHED = 120;

type Props = {
  pane: RefObject<HTMLElement | null>;
  sections: typeof lessonSections;
  /** Called before moving to a section, so that it can be opened. */
  onJump: (id: string) => void;
};

export function SectionNav({ pane, sections, onJump }: Props) {
  const [current, setCurrent] = useState(sections[0]?.id);

  useEffect(() => {
    // The pane scrolls on wide screens and the whole page on narrow ones. Capturing sees both.
    function follow() {
      const element = pane.current;
      if (!element) return;
      const top = Math.max(element.getBoundingClientRect().top, 0) + REACHED;
      const atEnd = element.scrollTop > 0 && element.scrollTop + element.clientHeight >= element.scrollHeight - 2;
      const reached = sections.filter(({ id }) => {
        const heading = document.getElementById(id);
        return heading !== null && (atEnd || heading.getBoundingClientRect().top <= top);
      });
      setCurrent((reached.at(-1) ?? sections[0])?.id);
    }
    document.addEventListener("scroll", follow, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", follow, { capture: true });
  }, [pane, sections]);

  // Without adding to the browser's history, so Back still leaves the lesson.
  function jump(event: MouseEvent, id: string) {
    event.preventDefault();
    onJump(id);
    const heading = document.getElementById(id);
    heading?.scrollIntoView();
    heading?.focus({ preventScroll: true });
    setCurrent(id);
  }

  return (
    <nav aria-label="Lesson sections" className="sticky top-0 z-10 border-b bg-background">
      <ul className="flex overflow-x-auto px-3.5">
        {sections.map(({ id, label }) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              onClick={(event) => jump(event, id)}
              aria-current={id === current ? "location" : undefined}
              className="-mb-px block border-b-2 border-transparent px-2.5 py-2.5 text-sm font-medium text-muted-foreground -outline-offset-2 hover:text-foreground aria-[current]:border-foreground aria-[current]:text-foreground"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
