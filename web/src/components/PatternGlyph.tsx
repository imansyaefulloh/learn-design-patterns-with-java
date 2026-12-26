import type { ReactNode } from "react";

const solid = { fill: "currentColor", stroke: "none" };
const soft = { fill: "currentColor", fillOpacity: 0.18 };
const dashed = { strokeDasharray: "3 3" };

/** One small drawing per pattern, showing its structure. */
const drawings: Record<string, ReactNode> = {
  // A machine that makes one thing, whose kind is still open.
  "factory-method": <><rect x="6" y="12" width="17" height="24" rx="2" {...soft} /><path d="M23 24h6" /><rect x="32" y="17" width="10" height="14" rx="2" {...dashed} /></>,
  // Two families of matching parts.
  "abstract-factory": <><circle cx="15" cy="15" r="6" /><rect x="28" y="9" width="12" height="12" rx="1" /><circle cx="15" cy="34" r="7" {...solid} /><rect x="27" y="27" width="14" height="14" rx="1" {...solid} /></>,
  // One layer after another.
  builder: <><rect x="9" y="32" width="30" height="8" rx="1" {...solid} /><rect x="9" y="20" width="30" height="8" rx="1" {...soft} /><rect x="9" y="8" width="30" height="8" rx="1" {...dashed} /></>,
  prototype: <><rect x="8" y="8" width="21" height="21" rx="2" /><rect x="19" y="19" width="21" height="21" rx="2" {...soft} /></>,
  singleton: <><circle cx="24" cy="24" r="16" /><circle cx="24" cy="24" r="6" {...solid} /></>,
  // A piece that turns a square side into a round one.
  adapter: <><rect x="4" y="15" width="11" height="18" rx="1" /><path d="M15 17h9l7 4v6l-7 4h-9z" {...soft} /><circle cx="38" cy="24" r="6" {...solid} /></>,
  bridge: <><path d="M11 24h26M11 15v18M37 15v18" /><rect x="6" y="7" width="10" height="10" rx="1" {...solid} /><rect x="6" y="31" width="10" height="10" rx="1" {...solid} /><circle cx="37" cy="12" r="5" /><circle cx="37" cy="36" r="5" /></>,
  composite: <><path d="M24 16v8M12 32v-8h24v8" /><rect x="18" y="6" width="12" height="10" rx="1" {...solid} /><rect x="6" y="32" width="12" height="10" rx="1" /><rect x="30" y="32" width="12" height="10" rx="1" /></>,
  decorator: <><rect x="6" y="6" width="36" height="36" rx="3" /><rect x="13" y="13" width="22" height="22" rx="2" {...soft} /><rect x="20" y="20" width="8" height="8" rx="1" {...solid} /></>,
  // One front for several different things.
  facade: <><path d="M15 12h15M15 24h15M15 36h15" /><rect x="6" y="6" width="9" height="36" rx="1" {...solid} /><circle cx="35" cy="12" r="4.5" /><rect x="31" y="20" width="8" height="8" rx="1" /><path d="M35 31.5l5 8.5H30z" /></>,
  flyweight: <><path d="M10 9l20 12M10 19l19 4M10 29l19-4M10 39l20-12" /><circle cx="8" cy="8" r="2.5" /><circle cx="8" cy="18.500" r="2.5" /><circle cx="8" cy="29.500" r="2.5" /><circle cx="8" cy="40" r="2.5" /><circle cx="35" cy="24" r="7" {...solid} /></>,
  proxy: <><circle cx="30" cy="24" r="11" {...soft} /><circle cx="17" cy="24" r="11" {...dashed} /></>,
  // One way in, several ways on, one of them chosen.
  strategy: <><path d="M11 24L33 10" /><path d="M11 24h22M11 24l22 14" {...dashed} /><circle cx="8" cy="24" r="4" /><circle cx="37" cy="9" r="5" {...solid} /><circle cx="37" cy="24" r="4" /><circle cx="37" cy="39" r="4" /></>,
  observer: <><circle cx="11" cy="24" r="5" {...solid} /><path d="M20 15a13 13 0 0 1 0 18M27 10a20 20 0 0 1 0 28M34 5a27 27 0 0 1 0 38" /></>,
  state: <><path d="M20 13l-8 16M17 36h14M36 29l-8-16" /><circle cx="24" cy="9" r="5.500" {...solid} /><circle cx="11" cy="36" r="5.500" /><circle cx="37" cy="36" r="5.500" /></>,
  "template-method": <><rect x="8" y="7" width="32" height="8" rx="1" {...solid} /><rect x="8" y="20" width="32" height="8" rx="1" {...dashed} /><rect x="8" y="33" width="32" height="8" rx="1" {...solid} /></>,
  command: <><path d="M12 17h18a9 9 0 0 1 0 18H14" /><path d="M19 9l-8 8 8 8" /></>,
  "chain-of-responsibility": <><path d="M13 24h6M29 24h6" /><circle cx="8" cy="24" r="5" /><circle cx="24" cy="24" r="5" /><circle cx="40" cy="24" r="5" {...solid} /></>,
  iterator: <><path d="M24 6v9M20 12l4 4 4-4" /><rect x="4" y="23" width="11" height="11" rx="1" /><rect x="18.500" y="23" width="11" height="11" rx="1" {...solid} /><rect x="33" y="23" width="11" height="11" rx="1" /></>,
  mediator: <><path d="M12 12l24 24M36 12L12 36" /><circle cx="24" cy="24" r="7" {...solid} /><circle cx="10" cy="10" r="4" /><circle cx="38" cy="10" r="4" /><circle cx="10" cy="38" r="4" /><circle cx="38" cy="38" r="4" /></>,
  // Earlier versions behind the current one.
  memento: <><path d="M8 30V10a2 2 0 0 1 2-2h20M13 35V15a2 2 0 0 1 2-2h20" /><rect x="18" y="18" width="23" height="23" rx="2" {...soft} /><path d="M29.500 24v6l4 2.500" /></>,
  visitor: <><path d="M14 27V16a8 8 0 0 1 8-8h4a8 8 0 0 1 8 8v11" {...dashed} /><circle cx="24" cy="8" r="4.500" {...solid} /><rect x="7" y="28" width="14" height="13" rx="1" /><circle cx="34" cy="34.500" r="6.500" /></>,
};

export function PatternGlyph({ slug, className, moves }: { slug: string; className?: string; /** Whether it moves along to the next page. */ moves?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden data-drawing={moves ? slug : undefined} className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {drawings[slug]}
    </svg>
  );
}
