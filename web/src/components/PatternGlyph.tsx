import type { CSSProperties, ReactNode } from "react";

const solid = { fill: "currentColor", stroke: "none" };
const soft = { fill: "currentColor", fillOpacity: 0.18 };
const dashed = { strokeDasharray: "3 3" };

/** Parts that move when the drawing plays. index.css has the movements, all of which end where the part belongs. */
const act = (name: "pop" | "draw" | "from" | "tour" | "turn", delay = 0, places: Record<string, string> = {}) => ({
  className: `act-${name}`,
  style: { "--d": `${delay}s`, ...places } as CSSProperties,
  // Lines are drawn as a part of their whole length.
  ...(name === "draw" ? { pathLength: 1 } : {}),
});
const from = (place: string, delay = 0) => act("from", delay, { "--from": place });
const tour = (first: string, second: string) => act("tour", 0, { "--first": first, "--second": second });

/** One small drawing per pattern, showing its structure. Played, it shows what the pattern does. */
const drawings: Record<string, ReactNode> = {
  // A machine that makes one thing, whose kind is still open.
  "factory-method": <><g {...from("-16px 0", 0.1)}><rect x="32" y="17" width="10" height="14" rx="2" {...dashed} /></g><path d="M23 24h6" {...act("draw")} /><rect x="6" y="12" width="17" height="24" rx="2" {...soft} /></>,
  // Two families of matching parts, one after the other.
  "abstract-factory": <><g {...act("pop")}><circle cx="15" cy="15" r="6" /><rect x="28" y="9" width="12" height="12" rx="1" /></g><g {...act("pop", 0.3)}><circle cx="15" cy="34" r="7" {...solid} /><rect x="27" y="27" width="14" height="14" rx="1" {...solid} /></g></>,
  // One layer after another.
  builder: <><g {...from("0 -10px")}><rect x="9" y="32" width="30" height="8" rx="1" {...solid} /></g><g {...from("0 -10px", 0.25)}><rect x="9" y="20" width="30" height="8" rx="1" {...soft} /></g><g {...from("0 -8px", 0.5)}><rect x="9" y="8" width="30" height="8" rx="1" {...dashed} /></g></>,
  // The copy comes out of the original.
  prototype: <><rect x="8" y="8" width="21" height="21" rx="2" /><g {...from("-11px -11px")}><rect x="19" y="19" width="21" height="21" rx="2" {...soft} /></g></>,
  singleton: <><circle cx="24" cy="24" r="16" {...act("draw")} /><g {...act("pop", 0.35)}><circle cx="24" cy="24" r="6" {...solid} /></g></>,
  // A piece that turns a square side into a round one.
  adapter: <><rect x="4" y="15" width="11" height="18" rx="1" /><g {...from("0 -14px")}><path d="M15 17h9l7 4v6l-7 4h-9z" {...soft} /></g><g {...from("8px 0", 0.3)}><circle cx="38" cy="24" r="6" {...solid} /></g></>,
  bridge: <><path d="M11 24h26M11 15v18M37 15v18" {...act("draw", 0.25)} /><g {...from("0 6px")}><rect x="6" y="7" width="10" height="10" rx="1" {...solid} /><circle cx="37" cy="12" r="5" /></g><g {...from("0 -6px")}><rect x="6" y="31" width="10" height="10" rx="1" {...solid} /><circle cx="37" cy="36" r="5" /></g></>,
  composite: <><path d="M24 16v8M12 32v-8h24v8" {...act("draw", 0.1)} /><g {...act("pop")}><rect x="18" y="6" width="12" height="10" rx="1" {...solid} /></g><g {...act("pop", 0.4)}><rect x="6" y="32" width="12" height="10" rx="1" /></g><g {...act("pop", 0.5)}><rect x="30" y="32" width="12" height="10" rx="1" /></g></>,
  // Wrapped, and wrapped again.
  decorator: <><g {...act("pop", 0.4)}><rect x="6" y="6" width="36" height="36" rx="3" /></g><g {...act("pop", 0.15)}><rect x="13" y="13" width="22" height="22" rx="2" {...soft} /></g><rect x="20" y="20" width="8" height="8" rx="1" {...solid} /></>,
  // One front for several different things.
  facade: <><path d="M15 12h15M15 24h15M15 36h15" {...act("draw")} /><rect x="6" y="6" width="9" height="36" rx="1" {...solid} /><g {...act("pop", 0.15)}><circle cx="35" cy="12" r="4.5" /></g><g {...act("pop", 0.3)}><rect x="31" y="20" width="8" height="8" rx="1" /></g><g {...act("pop", 0.45)}><path d="M35 31.5l5 8.5H30z" /></g></>,
  flyweight: <><path d="M10 9l20 12M10 19l19 4M10 29l19-4M10 39l20-12" {...act("draw")} /><circle cx="8" cy="8" r="2.5" /><circle cx="8" cy="18.5" r="2.5" /><circle cx="8" cy="29.5" r="2.5" /><circle cx="8" cy="40" r="2.5" /><g {...act("pop", 0.4)}><circle cx="35" cy="24" r="7" {...solid} /></g></>,
  // The stand-in steps in front.
  proxy: <><circle cx="30" cy="24" r="11" {...soft} /><g {...from("13px 0")}><circle cx="17" cy="24" r="11" {...dashed} /></g></>,
  // One way in, several ways on. The choice goes through all of them.
  strategy: <><path d="M11 24L33 10" {...act("draw", 0.35)} /><path d="M11 24h22M11 24l22 14" {...dashed} /><circle cx="8" cy="24" r="4" /><g {...tour("0 30px", "0 15px")}><circle cx="37" cy="9" r="5" {...solid} /></g><circle cx="37" cy="24" r="4" /><circle cx="37" cy="39" r="4" /></>,
  // The news spreads.
  observer: <><g {...act("pop")}><circle cx="11" cy="24" r="5" {...solid} /></g><g {...from("-7px 0", 0.15)}><path d="M20 15a13 13 0 0 1 0 18" /></g><g {...from("-7px 0", 0.3)}><path d="M27 10a20 20 0 0 1 0 28" /></g><g {...from("-7px 0", 0.45)}><path d="M34 5a27 27 0 0 1 0 38" /></g></>,
  // The current state goes round once.
  state: <><path d="M20 13l-8 16M17 36h14M36 29l-8-16" /><circle cx="11" cy="36" r="5.5" /><circle cx="37" cy="36" r="5.5" /><g {...tour("13px 27px", "-13px 27px")}><circle cx="24" cy="9" r="5.5" {...solid} /></g></>,
  // The steps are fixed. One of them is filled in.
  "template-method": <><rect x="8" y="7" width="32" height="8" rx="1" {...solid} /><g {...from("14px 0")}><rect x="8" y="20" width="32" height="8" rx="1" {...dashed} /></g><rect x="8" y="33" width="32" height="8" rx="1" {...solid} /></>,
  // Done, and undone.
  command: <><path d="M14 35h16a9 9 0 0 0 0-18H12" {...act("draw")} /><g {...from("8px 0", 0.35)}><path d="M19 9l-8 8 8 8" /></g></>,
  // The request is passed on until somebody takes it.
  "chain-of-responsibility": <><path d="M13 24h6M29 24h6" /><circle cx="8" cy="24" r="5" /><circle cx="24" cy="24" r="5" /><circle cx="40" cy="24" r="5" /><g {...tour("-32px 0", "-16px 0")}><circle cx="40" cy="24" r="5" {...solid} /></g></>,
  iterator: <><rect x="4" y="23" width="11" height="11" rx="1" /><rect x="18.5" y="23" width="11" height="11" rx="1" /><rect x="33" y="23" width="11" height="11" rx="1" /><g {...tour("-14.5px 0", "14.5px 0")}><path d="M24 6v9M20 12l4 4 4-4" /><rect x="18.5" y="23" width="11" height="11" rx="1" {...solid} /></g></>,
  mediator: <><path d="M24 24L12 12M24 24L36 12M24 24L12 36M24 24L36 36" {...act("draw", 0.2)} /><g {...act("pop")}><circle cx="24" cy="24" r="7" {...solid} /></g><circle cx="10" cy="10" r="4" /><circle cx="38" cy="10" r="4" /><circle cx="10" cy="38" r="4" /><circle cx="38" cy="38" r="4" /></>,
  // Earlier versions behind the current one, and the clock goes back.
  memento: <><g {...from("10px 10px", 0.15)}><path d="M8 30V10a2 2 0 0 1 2-2h20" /></g><g {...from("5px 5px")}><path d="M13 35V15a2 2 0 0 1 2-2h20" /></g><rect x="18" y="18" width="23" height="23" rx="2" {...soft} /><g {...act("turn", 0.1, { transformOrigin: "29.5px 30px" })}><path d="M29.5 24v6l4 2.5" /></g></>,
  // The visitor calls on both.
  visitor: <><path d="M14 27V16a8 8 0 0 1 8-8h4a8 8 0 0 1 8 8v11" {...dashed} /><rect x="7" y="28" width="14" height="13" rx="1" /><circle cx="34" cy="34.5" r="6.5" /><g {...tour("-10px 14px", "10px 14px")}><circle cx="24" cy="8" r="4.5" {...solid} /></g></>,
};

export function PatternGlyph({ slug, className, moves }: { slug: string; className?: string; /** Whether it moves along to the next page. */ moves?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden data-drawing={moves ? slug : undefined} className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {drawings[slug]}
    </svg>
  );
}
