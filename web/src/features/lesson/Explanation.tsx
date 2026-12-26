import { ExternalLink } from "lucide-react";
import { isValidElement, useMemo, useRef, type ComponentProps } from "react";
import { flushSync } from "react-dom";
import { JavaCode } from "@/components/JavaCode";
import { PatternGlyph } from "@/components/PatternGlyph";
import { ThemedImage } from "@/components/ThemedImage";
import { ExampleNav } from "./ExampleNav";
import { Hint, Hints } from "./Hints";
import type { Lesson } from "./lessons";
import { categories, type Category, type Pattern } from "./patterns";
import { SectionNav, exampleSections, lessonSections, sectionId } from "./SectionNav";
import { WhatChanged, WhatChangedContext } from "./WhatChanged";

const colors: Record<Category, string> = {
  creational: "text-creational bg-creational/8",
  structural: "text-structural bg-structural/8",
  behavioral: "text-behavioral bg-behavioral/8",
};

/** Can take focus, so a jump also moves keyboards and screen readers. */
const Heading = ({ children }: ComponentProps<"h2">) => (
  <h2 id={sectionId(String(children))} tabIndex={-1}>
    {children}
  </h2>
);

/** Long lines scroll sideways, so keyboards need a way to reach the block. */
function CodeBlock({ children }: ComponentProps<"pre">) {
  const code = isValidElement<{ children?: unknown }>(children) ? children.props.children : undefined;
  return <pre tabIndex={0}>{typeof code === "string" ? <JavaCode code={code} /> : children}</pre>;
}

type Props = {
  lesson: Lesson;
  pattern: Pattern;
  done: boolean;
  /** Whether "What changed" is open. */
  open: boolean;
  onOpen: () => void;
};

export function Explanation({ lesson, pattern, done, open, onOpen }: Props) {
  const whatChanged = useMemo(() => ({ open, onOpen }), [open, onOpen]);
  const pane = useRef<HTMLElement>(null);
  const Diagram = ({ alt }: { alt: string }) => (
    <div className="my-5 overflow-hidden rounded-lg border">
      <ThemedImage src={lesson.diagramUrl} dark={lesson.darkDiagramUrl} alt={alt} className="mx-auto w-full max-w-xl p-4" />
      {/* In a new tab, so the lesson stays exactly as it is. */}
      <a
        href="/diagrams"
        target="_blank"
        className="group flex min-h-11 items-center gap-3 border-t bg-card px-4 py-2 text-sm font-medium -outline-offset-2 transition-colors hover:bg-secondary"
      >
        <svg viewBox="0 0 36 16" aria-hidden className="h-4 w-9 shrink-0 fill-none stroke-current stroke-[1.5] text-muted-foreground group-hover:text-foreground">
          <path d="M1 8H23" strokeDasharray="4 3" />
          <path d="M24 2L35 8L24 14Z" />
        </svg>
        How to read this diagram<span className="sr-only"> (opens in a new tab)</span>
        <ExternalLink aria-hidden className="ml-auto size-4 text-muted-foreground group-hover:text-foreground" />
      </a>
    </div>
  );
  return (
    <section ref={pane} aria-label="Explanation" className="lesson-pane relative h-full overflow-auto -outline-offset-2 max-lg:h-auto max-lg:overflow-visible" tabIndex={0}>
      <div className="flex items-center gap-4 px-6 pt-6 pb-5">
        <span className={`grid size-16 shrink-0 place-items-center rounded-md ${colors[pattern.category]}`}>
          <PatternGlyph moves slug={pattern.slug} className="size-10" />
        </span>
        <div>
          <p className={`text-sm font-medium ${colors[pattern.category].split(" ")[0]}`}>
            {categories.find(({ id }) => id === pattern.category)?.title}
          </p>
          <h1 className="text-3xl leading-tight font-semibold tracking-tight">{pattern.title}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{pattern.summary}</p>
        </div>
      </div>
      <ExampleNav lesson={lesson} done={done} />
      <SectionNav
        pane={pane}
        sections={lesson.id === lesson.slug ? lessonSections : exampleSections}
        // Opened at once, so there is enough text to scroll to.
        onJump={(id) => id === sectionId("What changed") && flushSync(onOpen)}
      />
      <div className="lesson-text px-6 pb-16">
        <WhatChangedContext value={whatChanged}>
          <lesson.Explanation components={{ Diagram, h2: Heading, pre: CodeBlock, section: WhatChanged, Hints, Hint }} />
        </WhatChangedContext>
      </div>
    </section>
  );
}
