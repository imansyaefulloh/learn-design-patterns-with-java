import { ArrowRight, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { JavaCode } from "@/components/JavaCode";
import { PatternGlyph } from "@/components/PatternGlyph";
import { findPattern } from "@/features/lesson/patterns";
import { animateChange } from "@/lib/crossFade";
import { cards, type Card } from "./cards";

const titleOf = (pattern: string) => findPattern(pattern)?.title ?? "No pattern needed";

const primary = "inline-flex min-h-12 items-center gap-2 rounded-md bg-amber px-5 font-semibold text-ink press hover:bg-white";
const surface = "dealt relative rounded-xl border border-editor-line bg-editor p-5 outline-none sm:p-7";

/** Three questions to try right here, and the way to the others. */
export function PracticeDeck() {
  const [position, setPosition] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const card = cards[position];

  const dealt = useRef(false);

  function deal(next: number) {
    dealt.current = true;
    animateChange("deal", () => setPosition(next));
  }

  // The button that was pressed is gone, so the new card takes the focus.
  useEffect(() => {
    if (dealt.current) top.current?.focus();
  }, [position]);

  return (
    <section aria-labelledby="practice-title" className="overflow-x-clip bg-editor-deep text-on-dark dark-area">
      <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-10 px-6 py-16 lg:grid-cols-[5fr_7fr] lg:py-28">
        <div className="reveal">
          <h2 id="practice-title" className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-white sm:text-5xl">Which pattern fits?</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-on-dark-muted">
            At work, nobody tells you the name of the pattern. Practice with 25 short pieces of code. Sometimes, the best
            answer is no pattern at all.
          </p>
          <Link to="/practice" className={`${primary} mt-7`}>
            Start practicing <ArrowRight aria-hidden className="arrow size-4" />
          </Link>
        </div>
        <div className="grow-in relative isolate min-w-0 pb-8">
          {/* The cards below, as long as there are any. */}
          {cards.slice(position + 1).map(({ id }, depth) => (
            <div key={id} aria-hidden style={{ inset: `${depth + 1}rem ${depth + 1}rem ${1 - depth}rem`, zIndex: -depth }} className="absolute rounded-xl border border-on-dark-muted/40 bg-editor" />
          ))}
          <div ref={top} key={position} role="group" tabIndex={-1} aria-label={card ? `Card ${position + 1} of ${cards.length}` : "All cards done"} className={surface}>
            {card ? <Question card={card} isLast={position === cards.length - 1} onNext={() => deal(position + 1)} /> : <End onRestart={() => deal(0)} />}
          </div>
        </div>
      </div>
    </section>
  );
}

function Question({ card: { id, code, change, answer, choices }, isLast, onNext }: { card: Card; isLast: boolean; onNext: () => void }) {
  const [choice, setChoice] = useState<string>();
  const verdict = choice === answer ? (answer === "none" ? "Yes, this code is fine as it is." : `Yes, ${titleOf(answer)} fits here.`) : answer === "none" ? "No pattern is needed here." : `${titleOf(answer)} fits better here.`;
  return (
    <>
      <p className="font-medium text-white">{change} What would you use?</p>
      <pre tabIndex={0} role="region" aria-label={`Code: ${id.replace("-", " ")}`} className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed scheme-dark sm:text-[0.8125rem]"><JavaCode code={code} /></pre>
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        {Object.keys(choices).map((pattern) => (
          <button
            key={pattern}
            type="button"
            aria-pressed={choice === pattern}
            onClick={() => setChoice(pattern)}
            className="min-h-11 rounded-md border border-editor-line bg-editor-deep px-3 py-2 text-sm font-semibold text-white press hover:border-on-dark-muted aria-pressed:border-amber aria-pressed:bg-amber aria-pressed:text-ink"
          >
            {titleOf(pattern)}
          </button>
        ))}
      </div>
      {/* Room for the longest answer, so nothing below moves. */}
      <div className="mt-5 min-h-36 leading-relaxed sm:min-h-21">
        {!choice && <p className="text-on-dark-muted">Pick one to see why it fits, or why another one fits better. Nothing is scored.</p>}
        <div role="status">
          {choice && (
            <div key={choice} className="code-swap flex gap-5">
              {choice === answer && answer !== "none" && <PatternGlyph slug={answer} className="plays size-14 shrink-0 text-amber max-sm:hidden" />}
              <p>
                <strong className="font-semibold text-white">{verdict}</strong> {choices[choice]}
              </p>
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 h-11">
        {choice && (
          <button type="button" onClick={onNext} className="code-swap inline-flex h-11 items-center gap-2 font-semibold text-amber press hover:text-white">
            {isLast ? "Finish" : "Next card"} <ArrowRight aria-hidden className="arrow size-4" />
          </button>
        )}
      </div>
    </>
  );
}

function End({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="grid min-h-110 place-content-center justify-items-center gap-5 text-center">
      <div aria-hidden className="flex gap-6 text-amber">
        {["state", "observer", "decorator"].map((slug) => <PatternGlyph key={slug} slug={slug} className="plays size-16" />)}
      </div>
      <p className="text-3xl font-semibold tracking-tight text-white">That was all three</p>
      <p className="max-w-sm leading-relaxed text-on-dark-muted">The other 22 have a little more code. Each answer leads to the lesson, in case a pattern is new to you.</p>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <Link to="/practice" className={primary}>Try the other 22 <ArrowRight aria-hidden className="arrow size-4" /></Link>
        <button type="button" onClick={onRestart} className="inline-flex min-h-11 items-center gap-2 font-semibold press hover:text-white">
          <RotateCcw aria-hidden className="size-4" /> Start over
        </button>
      </div>
    </div>
  );
}
