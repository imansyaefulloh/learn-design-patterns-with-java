import { isValidElement, useMemo, useRef, type ComponentProps } from "react";
import { flushSync } from "react-dom";
import { JavaCode } from "@/components/JavaCode";
import { PatternGlyph } from "@/components/PatternGlyph";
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
    <div className="my-5 rounded-lg border p-4">
      <img src={lesson.diagramUrl} alt={alt} className="mx-auto w-full max-w-xl" />
      {/* In a new tab, so the lesson stays exactly as it is. */}
      <p className="mt-3 text-right text-sm">
        <a href="/diagrams" target="_blank" className="font-medium underline underline-offset-4">
          How to read this diagram<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </p>
    </div>
  );
  return (
    <section ref={pane} aria-label="Explanation" className="lesson-pane relative h-full overflow-auto -outline-offset-2 max-lg:h-auto max-lg:overflow-visible" tabIndex={0}>
      <div className="flex items-center gap-4 px-6 pt-6 pb-5">
        <span className={`grid size-16 shrink-0 place-items-center rounded-md ${colors[pattern.category]}`}>
          <PatternGlyph slug={pattern.slug} className="size-10" />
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
