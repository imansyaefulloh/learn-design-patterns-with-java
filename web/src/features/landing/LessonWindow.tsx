import { Check, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { JavaCode } from "@/components/JavaCode";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { fixTyped, given, messy, output } from "./shippingCode";

/** Time to look at the messy code first, then for each letter, and until the output is there. */
const FIRST = 900;
const PER_LETTER = 20;
const RUN = 500;

const END = fixTyped.length + 1;
const steps = ["Problem", "Pattern", "Fix", "Compare"];
/** A line has moved once its result was typed. */
const hasMoved = (result: string, letters: number) => letters >= fixTyped.indexOf(result) + result.length;

const code = "min-h-full overflow-x-auto px-(--side) py-3 font-mono text-[0.66rem] leading-[1.05rem] -outline-offset-2 scheme-dark xl:text-[0.75rem] xl:leading-[1.15rem]";

/** A lesson as it really is: messy code, the fix next to it, and the output. The fix is typed while you watch. */
export function LessonWindow() {
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const fix = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  // Letters typed so far. One more means that the output is there.
  const [progress, setProgress] = useState(0);
  const at = still ? END : progress;
  const done = at === END;

  useEffect(() => {
    if (seen || !fix.current) return;
    const observer = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && setSeen(true), { threshold: 0.4 });
    observer.observe(fix.current);
    return () => observer.disconnect();
  }, [seen]);

  useEffect(() => {
    if (!seen || done) return;
    const timer = setTimeout(() => setProgress(progress + 1), progress === 0 ? FIRST : progress === END - 1 ? RUN : PER_LETTER);
    return () => clearTimeout(timer);
  }, [seen, done, progress]);

  const current = done ? 3 : 2;
  const letters = Math.min(at, fixTyped.length);
  return (
    <div className="window grid overflow-hidden rounded-xl border border-editor-line bg-editor text-left lg:grid-cols-[12.5rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)]">
      <div className="bg-card p-4 text-card-foreground sm:max-lg:flex sm:max-lg:items-center sm:max-lg:gap-8 lg:p-5">
        <div>
          <p className="text-sm font-semibold text-behavioral">Behavioral</p>
          <h2 className="mt-0.5 text-2xl font-semibold tracking-tight">Strategy</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground max-lg:hidden">A shop adds drone delivery. In the messy version, that changes every method.</p>
        </div>
        <ol aria-label="Steps of a lesson" className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold sm:max-lg:mt-0 lg:mt-5 lg:flex-col lg:gap-3">
          {steps.map((step, index) => (
            <li key={step} aria-current={index === current ? "step" : undefined} className={`flex items-center gap-2 lg:gap-2.5 ${index > current ? "text-muted-foreground" : ""}`}>
              <span aria-hidden className={`grid size-4.5 place-items-center rounded-full border-2 transition-colors duration-300 ${index < current ? "border-creational-fill bg-creational-fill text-white" : index === current ? "border-amber bg-amber" : "border-input"}`}>
                {index < current && <Check className="size-3" strokeWidth={4} />}
              </span>
              <span>{step}{index < current && <span className="sr-only">, done</span>}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="grid min-w-0 md:grid-cols-2">
        <Pane title="Messy" about="One class does it all" color="text-(--edit)">
          <pre tabIndex={0} role="region" aria-label="Messy" className={`${code} bg-half-messy`}>
            {messy.map(({ text, moves }, index) => moves ? (
              <span key={index} data-moved={hasMoved(moves, at)} className="branch">
                {/* The indentation stays outside, so that only code is crossed out. */}
                {/^ */.exec(text)?.[0]}<span className="crossed"><JavaCode code={text.trim()} /></span>
              </span>
            ) : <span key={index} className="block min-h-[1lh]"><JavaCode code={text} /></span>)}
          </pre>
        </Pane>
        <Pane title="With Strategy" about="One class for each way" color="text-way-express">
          <div ref={fix} className="h-full bg-half-fixed">
            <pre tabIndex={0} role="region" aria-label="With Strategy" className={code}>
              <JavaCode code={`${given}\n\n`} />
              <span data-typed><JavaCode code={fixTyped.slice(0, letters)} /></span>
              {/* Room for the rest, so that nothing moves. */}
              {!done && <span aria-hidden className="typing">{fixTyped.slice(letters)}</span>}
            </pre>
          </div>
        </Pane>
        <div className="flex items-start justify-between gap-4 border-t border-editor-line bg-editor-deep px-(--side) py-3 md:col-span-2">
          <div style={{ visibility: done ? "visible" : "hidden" }} className={`text-xs leading-5 ${done ? "code-swap" : ""}`}>
            <p aria-hidden className="font-semibold text-way-express">The output matches the solution's.</p>
            <p className="font-mono text-[0.7rem] leading-5 md:flex md:flex-wrap md:gap-x-6">{output.map((line) => <span key={line} className="block">{line}</span>)}</p>
          </div>
          {!still && (
            <button type="button" onClick={() => { setSeen(true); setProgress(0); }} className="-my-1 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-md px-2 text-sm font-semibold text-on-dark-muted press hover:text-white">
              <RotateCcw aria-hidden className="size-4" /> <span className="max-sm:sr-only">Play again</span>
            </button>
          )}
        </div>
      </div>
      <p role="status" className="sr-only">{done && "The output matches the solution's."}</p>
    </div>
  );
}

function Pane({ title, about, color, children }: { title: string; about: string; color: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col md:not-first:border-l md:not-first:border-editor-line">
      <p className="flex items-baseline justify-between gap-3 bg-editor-deep px-(--side) py-2 text-sm">
        <span className={`font-semibold ${color}`}>{title}</span>
        <span className="text-xs text-on-dark-muted">{about}</span>
      </p>
      <div className="flex-1">{children}</div>
    </div>
  );
}
