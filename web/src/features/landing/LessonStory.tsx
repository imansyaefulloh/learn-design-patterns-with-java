import { Package, PackageCheck } from "lucide-react";
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { JavaCode } from "@/components/JavaCode";
import { Delivery, Listeners, useTracker } from "./Listeners";
import { fixed, main, messy, type CodeLine } from "./parcelCode";

const steps = [
  { name: "Problem", text: "Every lesson starts with code that works. Run it, and find out why the next change will hurt.", content: <Problem /> },
  { name: "Pattern", text: "One idea and one diagram. Here, the tracker keeps a list. Choose who is on it, then deliver the parcel.", content: <Pattern /> },
  { name: "Fix", text: "Edit real files in your browser. Hints are there if you get stuck, and there's no timer.", content: <Fix /> },
  { name: "Compare", text: "See whether the output still matches. Then put your code next to a worked solution.", content: <Compare /> },
];

/** The bar at the top of the page, which covers what is scrolled under it. */
const NAVBAR = 56;

/** Where an element belongs, also while it's still rising into place. */
function placeOnPage(element: HTMLElement): number {
  const parent = element.offsetParent as HTMLElement | null;
  return element.offsetTop + (parent ? placeOnPage(parent) : 0);
}

/** What a lesson is like, told with a real one. All steps are in view, and one of them is open. */
export function LessonStory() {
  const [current, setCurrent] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const id = useId();
  const Parcel = current === steps.length - 1 ? PackageCheck : Package;

  const open = (index: number) => {
    setCurrent(index);
    // On top of each other, a step moves up when one above it closes. Its title must not leave the screen.
    const all = list.current;
    const closed = all?.children[index] as HTMLElement | undefined;
    if (!all || !closed || index <= current || getComputedStyle(all).display === "flex") return;
    const top = placeOnPage(all) + index * closed.offsetHeight - NAVBAR - 16;
    if (top < window.scrollY) window.scrollTo({ top });
  };

  return (
    <section aria-labelledby="steps-title" className="bg-card">
      <div className="mx-auto max-w-6xl px-6 py-14 lg:py-24">
        <div className="reveal flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <h2 id="steps-title" className="max-w-xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
            You understand a pattern once you've needed it
          </h2>
          <p className="max-w-sm text-lg leading-relaxed text-muted-foreground">Every lesson has the same four steps. Open them to see the Observer lesson, shortened.</p>
        </div>
        <div className="reveal dark-area @container mt-10">
          <div className="steps relative overflow-clip rounded-xl text-on-dark" style={{ "--current": current } as CSSProperties}>
            <ol ref={list} className="step-list">
              {steps.map(({ name, text, content }, index) => {
                const isOpen = index === current;
                return (
                  <li key={name} data-open={isOpen} data-done={index < current} className="step">
                    <span aria-hidden className="stop" />
                    <h3 className="step-title font-semibold tracking-tight">
                      <button type="button" id={`${id}-${index}`} aria-expanded={isOpen} aria-disabled={isOpen} aria-controls={`${id}-${index}-body`} onClick={() => open(index)}>
                        {name}
                      </button>
                    </h3>
                    <div id={`${id}-${index}-body`} role="region" aria-labelledby={`${id}-${index}`} inert={!isOpen} aria-hidden={!isOpen} className="step-body">
                      <p className="max-w-lg leading-relaxed text-on-dark">{text}</p>
                      {content}
                    </div>
                  </li>
                );
              })}
            </ol>
            <span aria-hidden className="parcel"><Parcel className="size-5" /></span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Problem() {
  return (
    <>
      <Code name="ParcelTracker.java" lines={messy} color="var(--edit)" />
      <Note large title="It works. But who has to change?">The warehouse wants to know too? Edit this class. Some customers don't want emails? Edit it again.</Note>
    </>
  );
}

function Pattern() {
  const tracker = useTracker();
  return (
    <>
      <div className="min-h-0 flex-1"><Listeners tracker={tracker} /></div>
      <div className="h-40 shrink-0 sm:h-24"><Delivery tracker={tracker} /></div>
    </>
  );
}

function Fix() {
  return (
    <>
      <Code name="ParcelTracker.java" lines={fixed} color="var(--way-express)" />
      <Note title="Hint">Both calls pass on the same news. With the same method in both classes, one loop can tell everybody.</Note>
    </>
  );
}

const output = [
  { text: "Email: your parcel P-17 is delivered", same: true },
  { text: "Support screen: P-17 -> delivered", same: true },
  { text: "Warehouse: P-17 is delivered", same: false },
];

function Compare() {
  return (
    <>
      <Code name="Main.java" lines={main} color="var(--way-express)" />
      <ul aria-label="Output" className="font-mono text-xs leading-5 sm:text-[0.8125rem]">
        {output.map(({ text, same }) => (
          <li key={text} className="printed flex flex-wrap justify-between gap-x-4 border-t border-white/15 py-1.5">
            <span>{text}</span>
            <span className={`font-sans ${same ? "text-on-dark-muted" : "font-semibold text-way-express"}`}>{same ? "same as before" : "new"}</span>
          </li>
        ))}
      </ul>
      <Note title="The warehouse is one more line">And ParcelTracker didn't have to change for it.</Note>
    </>
  );
}

function Code({ name, lines, color }: { name: string; lines: CodeLine[]; color: string }) {
  return (
    <pre tabIndex={0} role="region" aria-label={name} style={{ "--mark": color } as CSSProperties} className="overflow-x-auto rounded-md bg-black/25 py-3 lg:py-2 font-mono text-xs leading-[1.375rem] scheme-dark lg:leading-5 sm:text-[0.8125rem]">
      <span className="block w-max min-w-full">
        {lines.map(({ text, marked }, index) => <span key={index} data-marked={marked} className="step-line"><JavaCode code={text} /></span>)}
      </span>
    </pre>
  );
}

function Note({ title, large = false, children }: { title: string; large?: boolean; children: ReactNode }) {
  return (
    <div className={`max-w-lg leading-relaxed ${large ? "mt-2" : "text-sm"}`}>
      <p className={`font-semibold text-white ${large ? "text-lg" : ""}`}>{title}</p>
      <p className="mt-0.5 text-on-dark-muted">{children}</p>
    </div>
  );
}
