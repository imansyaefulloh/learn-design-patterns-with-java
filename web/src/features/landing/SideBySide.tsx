import { useEffect, useState, type CSSProperties } from "react";
import { JavaCode } from "@/components/JavaCode";
import { changes, codeOf, editsFor, LINES, ribbonsOf, type Change, type Line, type Version } from "./shippingCode";

const stream = { standard: "bg-way-standard/22", express: "bg-way-express/20", drone: "bg-amber/22" };
const flow = { standard: "fill-way-standard/22", express: "fill-way-express/20", drone: "fill-amber/22" };
/** Time to follow each edit on the messy side. */
const PER_EDIT = 650;
const at = (place: number) => ({ "--at": place }) as CSSProperties;

/** The same rules, scattered on the left and sorted on the right. Streams show where each one goes. */
export function SideBySide() {
  const [change, setChange] = useState<Change>();
  const [edits, setEdits] = useState(0);
  const [opening, setOpening] = useState(true);
  const needed = change ? editsFor(change) : 0;
  const done = edits >= needed;

  // One place after the other, because that's what the work is like.
  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setEdits(edits + 1), PER_EDIT);
    return () => clearTimeout(timer);
  }, [done, edits]);

  function choose(chosen: Change) {
    setOpening(false);
    setChange(chosen === change ? undefined : chosen);
    setEdits(chosen === change ? 0 : 1);
  }

  const result = changes.find(({ id }) => id === change);
  return (
    <div className="linked" data-opening={opening || undefined}>
      <div className="flex justify-center">
        <div role="group" aria-labelledby="change-title" className="relative z-10 flex items-center gap-1.5 rounded-xl border border-white/20 bg-editor-deep p-1.5 max-md:w-full max-md:flex-col max-md:items-stretch">
          <p id="change-title" className="px-3 text-sm text-on-dark-muted max-md:py-1.5">What has to change next?</p>
          {changes.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === change}
              onClick={() => choose(id)}
              className="min-h-10 rounded-lg bg-white/8 px-4 text-sm font-semibold text-white press hover:bg-white/18 aria-pressed:bg-amber aria-pressed:text-ink max-md:min-h-11"
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 grid lg:grid-cols-[minmax(0,1fr)_6rem_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_8rem_minmax(0,1fr)]">
        <Side version="messy" lines={codeOf("messy", change, edits)} change={change} result={result && (done ? result.messy : `${edits} method${edits > 1 ? "s" : ""} edited`)} edits={edits} />
        <Ribbons change={change} edits={edits} />
        <Side version="strategy" lines={codeOf("strategy", change)} change={change} result={result?.strategy} edits={Math.min(edits, 1)} />
      </div>
      <p role="status" className="sr-only">{result && done && `Messy: ${result.messy}. With Strategy: ${result.strategy}`}</p>
    </div>
  );
}

const about: Record<Version, { title: string; text: string }> = {
  messy: { title: "Messy", text: "Every method knows every way to ship" },
  strategy: { title: "With Strategy", text: "Every way to ship is its own class" },
};

type SideProps = { version: Version; lines: Line[]; change: Change | undefined; result: string | undefined; edits: number };

function Side({ version, lines, change, result, edits }: SideProps) {
  const { title, text } = about[version];
  return (
    // On small screens, each side brings its own color. On wide ones, the whole Hero is split.
    <div role="group" aria-label={title} data-side={version} className={`relative min-w-0 ${version === "strategy" ? "max-lg:-mx-6 max-lg:bg-half-fixed max-lg:px-6 max-lg:pt-8 max-lg:pb-10" : "max-lg:pb-8"}`}>
      <div className={version === "strategy" ? "lg:pl-5" : ""}>
        <h2 className="text-lg font-semibold tracking-tight text-white">{title}</h2>
        <p key={`${result}`} className={`min-h-12 text-sm sm:min-h-5 ${result ? "code-swap font-semibold text-amber" : "text-on-dark-muted"}`}>
          {result ? <><Tally edits={edits} /><span>{result}</span></> : text}
        </p>
      </div>
      <div className="relative mt-3" style={{ height: `calc(${LINES} * 1.375rem)` }}>
        {/* The streams go on to the edge of the screen. */}
        <div aria-hidden className={`pointer-events-none absolute inset-y-0 ${version === "messy" ? "-left-[100vw] right-0 max-lg:-right-6" : "-right-[100vw] left-0 max-lg:-left-6"}`}>
          {lines.map(({ id, way }, index) => way && <span key={id} data-way={way} style={at(index)} className={`hero-line pours w-full ${stream[way]}`} />)}
        </div>
        <pre tabIndex={0} role="region" aria-label={`${title} code`} className="relative h-full font-mono text-xs leading-5.5 -outline-offset-2 scheme-dark max-lg:-mx-6 max-lg:overflow-x-auto xl:text-[0.8125rem]">
          {/* As wide as the longest line, because lines that move don't take up room. */}
          <span className="relative block h-full max-lg:w-[calc(57ch+3rem)]">
            {lines.map(({ id, text, way }, index) => {
              const edited = change !== undefined && (way === change || (change === "price" && id === "standard-price"));
              return (
                <span key={id} data-way={way} style={at(index)} className={`hero-line max-lg:px-6 ${version === "strategy" ? "lg:pl-5" : ""} ${edited ? "edited" : way ? "settles" : ""}`}>
                  <JavaCode code={`${text}\n`} />
                </span>
              );
            })}
          </span>
        </pre>
        {version === "strategy" && lines.length + 5 <= LINES && (
          <p aria-hidden style={{ ...at(lines.length + 1), height: `calc(${LINES - lines.length - 1} * 1.375rem)` }} className="hero-line grid place-items-center rounded-lg border border-dashed border-on-dark-muted/40 text-sm text-on-dark-muted lg:left-5">
            Room for the next class
          </p>
        )}
      </div>
    </div>
  );
}

/** One mark for each place that had to be touched. */
function Tally({ edits }: { edits: number }) {
  return (
    <span aria-hidden className="mr-2 inline-flex gap-1 align-[-1px]">
      {Array.from({ length: edits }, (_, index) => <span key={index} className="h-3 w-1 rounded-full bg-amber" />)}
    </span>
  );
}

/** Drawn in lines of code: one unit down is one line, on both sides. */
function Ribbons({ change, edits }: { change: Change | undefined; edits: number }) {
  return (
    <svg aria-hidden viewBox={`0 0 100 ${LINES}`} preserveAspectRatio="none" style={{ height: `calc(${LINES} * 1.375rem)` }} className="w-full self-end max-lg:hidden">
      {ribbonsOf(change, edits).map(({ id, way, from, to }) => {
        const shape = `M0 ${from}C50 ${from} 50 ${to} 100 ${to}V${to + 1}C50 ${to + 1} 50 ${from + 1} 0 ${from + 1}Z`;
        // The style lets it move along with its lines. Browsers that don't know it use the attribute.
        return <path key={id} data-way={way} d={shape} style={{ d: `path("${shape}")` } as CSSProperties} className={`ribbon ${flow[way]}`} />;
      })}
    </svg>
  );
}
