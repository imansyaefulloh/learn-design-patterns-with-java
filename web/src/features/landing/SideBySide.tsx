import { Redo2, Undo2 } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { JavaCode } from "@/components/JavaCode";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { EDITS, LINES, messyCode, strategyCode, type Line } from "./shippingCode";

/** Time to follow each edit on the messy side. */
const PER_EDIT = 700;
const at = (place: number) => ({ "--at": place }) as CSSProperties;

/** The same request on both sides, as a diff: edits all over the place, or one new class. */
export function SideBySide() {
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");
  const code = useRef<HTMLDivElement>(null);
  // Edits made so far on the messy side. The other side is done with the first one.
  const [edits, setEdits] = useState(still ? EDITS : 0);
  const [waiting, setWaiting] = useState(!still);
  const changed = edits > 0;
  const done = edits === EDITS;

  // The change is made as soon as the code can be seen, unless somebody was faster.
  useEffect(() => {
    if (!waiting || !code.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setWaiting(false);
        setEdits(1);
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    observer.observe(code.current);
    return () => observer.disconnect();
  }, [waiting]);

  // One place after the other, because that's what the work is like.
  useEffect(() => {
    if (!changed || done) return;
    const timer = setTimeout(() => setEdits(edits + 1), PER_EDIT);
    return () => clearTimeout(timer);
  }, [changed, done, edits]);

  function toggle() {
    setWaiting(false);
    setEdits(changed ? 0 : still ? EDITS : 1);
  }

  const messyResult = changed ? `${edits} method${edits > 1 ? "s" : ""} edited` : undefined;
  const strategyResult = changed ? "1 class added, nothing else touched" : undefined;
  const Icon = changed ? Undo2 : Redo2;
  return (
    <div>
      <div role="group" aria-labelledby="request" className="flex flex-wrap items-center gap-x-4 border-t border-white/15 pt-3">
        <p id="request" className="text-on-dark-muted">The request: <span className="font-semibold text-white">add drone delivery</span></p>
        <button type="button" onClick={toggle} className="-mx-2 inline-flex min-h-11 min-w-20 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-on-dark-muted press hover:text-white">
          <Icon aria-hidden className="size-4" /> {changed ? "Undo" : "Add it"}
        </button>
      </div>
      <div ref={code} className="mt-3 grid lg:grid-cols-2 lg:gap-x-16">
        <Side title="Messy" about="Every method knows every way to ship" lines={messyCode(edits)} result={messyResult} />
        <Side title="With Strategy" about="Every way to ship is its own class" lines={strategyCode(changed)} result={strategyResult} fixed />
      </div>
      <p role="status" className="sr-only">{done && `Messy: ${messyResult}. With Strategy: ${strategyResult}.`}</p>
    </div>
  );
}

type SideProps = { title: string; about: string; lines: Line[]; result: string | undefined; fixed?: boolean };

function Side({ title, about, lines, result, fixed = false }: SideProps) {
  return (
    // On small screens, each side brings its own color. On wide ones, the whole Hero is split.
    <div
      role="group"
      aria-label={title}
      data-result={result && "shown"}
      className={`min-w-0 ${fixed ? "[--added:var(--way-express)] max-lg:-mx-6 max-lg:bg-half-fixed max-lg:px-6 max-lg:pt-8 max-lg:pb-10" : "[--added:var(--edit)] max-lg:pb-8"}`}
    >
      <h2 className="text-lg font-semibold tracking-tight text-white">{title}</h2>
      <p key={result} className={`text-sm ${result ? "code-swap font-semibold text-(--added)" : "text-on-dark-muted"}`}>{result ?? about}</p>
      <pre
        tabIndex={0}
        role="region"
        aria-label={`${title} code`}
        style={{ height: `calc(${LINES} * 1.375rem)` }}
        className="relative mt-3 font-mono text-xs leading-5.5 -outline-offset-2 scheme-dark max-lg:-mx-6 max-lg:overflow-x-auto max-lg:overflow-y-hidden xl:text-[0.8125rem]"
      >
        {/* As wide as the longest line, because lines that move don't take up room. */}
        <span className="relative block h-full max-lg:min-w-[calc(57ch+3.5rem)]">
          {lines.map(({ id, text, added }, index) => (
            <span key={id} data-added={added} style={at(index)} className="hero-line pl-6">
              <JavaCode code={`${text}\n`} />
            </span>
          ))}
        </span>
      </pre>
    </div>
  );
}
