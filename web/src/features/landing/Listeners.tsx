import { PackageCheck } from "lucide-react";
import { useState } from "react";

const listeners = [
  { name: "Email", hears: "Email: your parcel P-17 is delivered" },
  { name: "Support screen", hears: "Support screen: P-17 -> delivered" },
  { name: "Warehouse", hears: "Warehouse: P-17 is delivered" },
];

/** Who listens to the parcel tracker, and who heard the last news. */
export function useTracker() {
  const [listening, setListening] = useState<readonly string[]>(["Email", "Support screen"]);
  const [news, setNews] = useState<{ number: number; heardBy: readonly string[] }>({ number: 0, heardBy: [] });
  return {
    listening,
    news,
    toggle: (name: string) => setListening(listening.includes(name) ? listening.filter((other) => other !== name) : [...listening, name]),
    deliver: () => setNews({ number: news.number + 1, heardBy: listening }),
  };
}

type Tracker = ReturnType<typeof useTracker>;

/** The diagram of the pattern, but it works. News travels along the lines. */
export function Listeners({ tracker: { listening, news, toggle } }: { tracker: Tracker }) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="relative w-29 shrink-0 rounded-md border border-on-dark-muted bg-editor-mark font-mono text-[0.6875rem] text-white sm:w-40 sm:text-xs">
        <p className="border-b border-on-dark-muted px-2 py-2 font-semibold sm:px-3">ParcelTracker</p>
        <p className="px-2 py-2 text-on-dark-muted sm:px-3">updateStatus(…)</p>
        {news.number > 0 && <span key={news.number} aria-hidden className="ping absolute -inset-px rounded-md" />}
      </div>
      {/* One unit is one pixel, so dashes and arrows keep their shape. */}
      <svg aria-hidden viewBox="0 0 96 224" className="h-56 w-24 shrink fill-none stroke-2 min-w-0 max-sm:w-14" preserveAspectRatio="none">
        {listeners.map(({ name }, index) => {
          const line = `M0 112C48 112 48 ${32 + index * 80} 96 ${32 + index * 80}`;
          const on = listening.includes(name);
          return (
            <g key={name}>
              <path d={line} className={on ? "stroke-on-dark-muted" : "stroke-on-dark-muted/45"} strokeDasharray={on ? undefined : "4 6"} />
              {news.heardBy.includes(name) && <path key={news.number} d={line} pathLength={1} className="signal stroke-amber" strokeWidth={4} strokeLinecap="round" />}
            </g>
          );
        })}
      </svg>
      <ul aria-label="Listeners" className="w-37 shrink-0 space-y-4 max-[22.5rem]:w-24 sm:w-48">
        {listeners.map(({ name }) => {
          const on = listening.includes(name);
          return (
            <li key={name}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(name)}
                className={`relative flex h-16 w-full items-center justify-between gap-2 rounded-md border px-3 max-[22.5rem]:px-2 text-left text-sm font-semibold press hover:border-white hover:text-white ${on ? "border-on-dark-muted bg-editor-mark text-white" : "border-dashed border-on-dark-muted text-on-dark-muted"}`}
              >
                {name}
                <span aria-hidden className={`flex h-5 w-9 shrink-0 rounded-full max-[22.5rem]:hidden p-0.5 transition-colors ${on ? "bg-way-express" : "bg-editor-line"}`}>
                  <span className={`size-4 rounded-full transition-[translate] ${on ? "translate-x-4 bg-ink" : "bg-on-dark-muted"}`} />
                </span>
                {news.heardBy.includes(name) && <span key={news.number} aria-hidden className="ping ping-late absolute -inset-px rounded-md" />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function Delivery({ tracker: { news, deliver } }: { tracker: Tracker }) {
  const heard = listeners.filter(({ name }) => news.heardBy.includes(name));
  return (
    <div className="flex h-full gap-x-6 gap-y-3 text-sm max-sm:flex-col sm:items-center">
      <button type="button" onClick={deliver} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-amber px-4 font-semibold text-ink press hover:bg-white">
        <PackageCheck aria-hidden className="size-4" /> Deliver the parcel
      </button>
      <div role="status" className="min-w-0">
        {news.number > 0 && heard.length === 0 && <p key={news.number} className="code-swap text-on-dark-muted">Nobody is listening, and the tracker doesn't mind.</p>}
        {heard.length > 0 && (
          <ul key={news.number} className="font-mono text-xs leading-6">
            {heard.map(({ name, hears }) => <li key={name} className="heard">{hears}</li>)}
          </ul>
        )}
      </div>
    </div>
  );
}
