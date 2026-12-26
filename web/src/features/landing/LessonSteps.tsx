import type { ReactNode } from "react";
import { PatternGlyph } from "@/components/PatternGlyph";
import { JavaCode } from "@/components/JavaCode";

const steps: { title: string; text: string; picture: ReactNode }[] = [
  {
    title: "Feel the problem",
    text: "Run code that works, and find out why the next change will hurt.",
    picture: <pre className="font-mono text-xs leading-6 text-on-dark"><JavaCode code={'} else if (method.equals("a")) {\n} else if (method.equals("b")) {\n} else if (method.equals("c")) {'} /></pre>,
  },
  {
    title: "Meet the pattern",
    text: "A short explanation and one diagram. No walls of theory.",
    picture: <PatternGlyph slug="strategy" className="size-20 text-amber" />,
  },
  {
    title: "Fix it yourself",
    text: "Edit real files in your browser and run them as often as you like.",
    picture: <pre className="font-mono text-xs leading-6 text-on-dark"><JavaCode code={"interface Shipping {\n    int price(int kg);\n}"} /></pre>,
  },
  {
    title: "Compare",
    text: "Open a worked solution, and read when the pattern isn't worth it.",
    picture: (
      <div className="w-full max-w-48 text-xs">
        <div className="flex border-b border-editor-line font-medium">
          <span className="px-2.5 py-1.5 text-on-dark-muted">Your code</span>
          <span className="-mb-px border-b-2 border-amber px-2.5 py-1.5 text-white">Solution</span>
        </div>
        <pre className="px-2.5 pt-2.5 font-mono text-on-dark"><JavaCode code="EXPRESS.price(2)" /></pre>
      </div>
    ),
  },
];

export function LessonSteps() {
  return (
    <section aria-labelledby="steps-title" className="border-b bg-card">
      <div className="mx-auto max-w-6xl px-6 py-16 lg:py-24">
        <h2 id="steps-title" className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          You understand a pattern once you've needed it
        </h2>
        <ol className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ title, text, picture }, index) => (
            <li key={title}>
              <div aria-hidden className="flex h-32 items-center justify-center overflow-hidden rounded-lg bg-editor px-4">{picture}</div>
              <h3 className="mt-4 font-semibold">{index + 1}. {title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
