import { Plus, Undo2 } from "lucide-react";
import { useState } from "react";
import { JavaCode } from "@/components/JavaCode";
import { codeOf, LINES, ribbonsOf, type Version } from "./shippingCode";

const band = {
  standard: "bg-way-standard/12 shadow-[inset_3px_0_0_var(--way-standard)]",
  express: "bg-way-express/14 shadow-[inset_3px_0_0_var(--way-express)]",
  drone: "bg-amber/16 shadow-[inset_3px_0_0_var(--amber)]",
};
/** Lines of one class. */
const NEXT_CLASS = 5;
const flow = { standard: "fill-way-standard/25", express: "fill-way-express/28", drone: "fill-amber/50" };

/** The same rules, scattered on the left and sorted on the right. Ribbons show where each one goes. */
export function SideBySide() {
  const [changed, setChanged] = useState(false);
  return (
    <div className="linked grid gap-y-5 lg:grid-cols-[minmax(0,1fr)_5rem_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_7rem_minmax(0,1fr)]">
      <Panel version="messy" changed={changed} />
      <div className="max-lg:order-first">
        <div className="flex items-center justify-center lg:h-20">
          <button
            type="button"
            onClick={() => setChanged(!changed)}
            className="relative z-10 inline-flex h-11 w-52 shrink-0 items-center justify-center gap-2 rounded-md border border-amber bg-editor-deep font-semibold text-amber press hover:bg-amber hover:text-ink"
          >
            {changed ? <Undo2 aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" strokeWidth={3} />}
            {changed ? "Take it back" : "Add drone delivery"}
          </button>
        </div>
        <Ribbons key={String(changed)} changed={changed} />
      </div>
      <Panel version="strategy" changed={changed} />
      <p role="status" className="sr-only">
        {changed && "Messy: 3 methods edited that already worked. With Strategy: 1 class added, and nothing else touched."}
      </p>
    </div>
  );
}

const about: Record<Version, { title: string; before: string; after: string }> = {
  messy: { title: "Messy", before: "Every method knows every way to ship", after: "3 methods edited that already worked" },
  strategy: { title: "With Strategy", before: "Every way to ship is its own class", after: "1 class added, nothing else touched" },
};

function Panel({ version, changed }: { version: Version; changed: boolean }) {
  const { title, before, after } = about[version];
  return (
    <div role="group" aria-label={title} className="min-w-0">
      <div className={`flex flex-col justify-center pb-3 lg:h-20 ${version === "strategy" ? "lg:items-end" : ""}`}>
        <h2 className="text-xl font-semibold tracking-tight text-white">{title}</h2>
        <p key={String(changed)} className={`text-sm ${changed ? "code-swap font-medium text-amber" : "text-on-dark-muted"}`}>{changed ? after : before}</p>
      </div>
      <div className="relative">
        <pre
          tabIndex={0}
          role="region"
          aria-label={`${title} code`}
          style={{ minHeight: `calc(${LINES} * 1.375rem + 2rem)` }}
          className="overflow-x-auto rounded-xl bg-editor py-4 font-mono text-xs leading-5.5 -outline-offset-2 scheme-dark xl:text-[0.8125rem]"
        >
          <span className="block w-max min-w-full">
            {codeOf(version, changed).map(({ text, way }, index) => (
              <span key={index} data-way={way} className={`block h-5.5 px-4 xl:px-5 ${way ? band[way] : ""} ${way === "drone" ? "edited" : ""}`}>
                <JavaCode code={`${text}\n`} />
              </span>
            ))}
          </span>
        </pre>
        {version === "strategy" && !changed && (
          <p
            aria-hidden
            style={{ height: `calc(${NEXT_CLASS} * 1.375rem)` }}
            className="absolute inset-x-4 bottom-4 grid place-items-center rounded-md border border-dashed border-editor-line text-sm text-on-dark-muted"
          >
            Room for the next class
          </p>
        )}
      </div>
    </div>
  );
}

/** Drawn in lines of code: one unit down is one line, on both sides. */
function Ribbons({ changed }: { changed: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 100 ${LINES}`}
      preserveAspectRatio="none"
      style={{ height: `calc(${LINES} * 1.375rem)` }}
      className="ribbons mt-4 w-full max-lg:hidden"
    >
      {ribbonsOf(changed).map(({ way, key, from, to }) => (
        <path key={key} data-way={way} d={`M0 ${from}C50 ${from} 50 ${to} 100 ${to}V${to + 1}C50 ${to + 1} 50 ${from + 1} 0 ${from + 1}Z`} className={flow[way]} />
      ))}
    </svg>
  );
}
