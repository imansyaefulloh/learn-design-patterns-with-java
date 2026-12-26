import { Plus, Undo2 } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

type Version = "messy" | "strategy";
type Way = { constant: string; name: string; price: string; days: string; color: string };

const ways: Way[] = [
  { constant: "STANDARD", name: "Standard", price: "500 + 100 * kg", days: "5", color: "bg-code-type/15 text-code-type" },
  { constant: "EXPRESS", name: "Express", price: "1200 + 250 * kg", days: "1", color: "bg-code-string/15 text-code-string" },
];
const drone: Way = { constant: "DRONE", name: "Drone", price: "900 + 400 * kg", days: "0", color: "bg-amber/20 text-amber" };

const titles: Record<Version, string> = { messy: "Messy", strategy: "With Strategy" };
const captions: Record<Version, [before: string, after: string]> = {
  messy: ["One class knows every way to ship.", "3 edits in code that already worked."],
  strategy: ["Each way to ship has its own class.", "1 new class. Nothing that worked was touched."],
};

const stillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The same rules in one class or in several. They visibly move, because that's what refactoring is. */
export function Refactoring() {
  const [version, setVersion] = useState<Version>("messy");
  const [changed, setChanged] = useState(false);
  const [touched, setTouched] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const last = useRef(version);
  const shown = changed ? [...ways, drone] : ways;

  // Shows once what this is about, unless the visitor is faster.
  useEffect(() => {
    if (touched || stillness() || !scene.current) return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (entry?.isIntersecting) timer = window.setTimeout(() => setVersion("strategy"), 1600);
      },
      { threshold: 0.6 },
    );
    observer.observe(scene.current);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [touched]);

  // Both layouts are always there, so every rule can start from its place in the other one.
  useLayoutEffect(() => {
    if (last.current === version) return;
    const rules = (name: Version) => [...(scene.current?.querySelectorAll<HTMLElement>(`[data-version=${name}] [data-rule]`) ?? [])];
    const twins = rules(last.current);
    last.current = version;
    if (stillness()) return;
    rules(version).forEach((rule, index) => {
      const start = twins.find((twin) => twin.dataset.rule === rule.dataset.rule)?.getBoundingClientRect();
      if (!start) return;
      const end = rule.getBoundingClientRect();
      rule.animate(
        { translate: [`${start.x - end.x}px ${start.y - end.y}px`, "0 0"] },
        { duration: 700, delay: index * 45, easing: "cubic-bezier(0.3, 0.9, 0.2, 1)", fill: "backwards" },
      );
    });
  }, [version]);

  const show = (next: Version) => {
    setTouched(true);
    setVersion(next);
  };

  return (
    <div ref={scene} className="min-w-0 rounded-xl border border-editor-line bg-editor">
      <div className="flex items-center justify-center border-b border-editor-line p-3">
        <div className="flex rounded-md bg-editor-deep p-1">
          {(["messy", "strategy"] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={version === name}
              onClick={() => show(name)}
              className="h-9 rounded-sm px-4 text-sm font-semibold text-on-dark-muted press hover:text-white aria-pressed:bg-editor-line aria-pressed:text-white"
            >
              {titles[name]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid min-h-104 p-4 font-mono text-xs leading-6 text-on-dark-muted max-[22.5rem]:p-2 max-[22.5rem]:text-[0.6875rem] sm:min-h-108 sm:p-6 xl:text-[0.8125rem]">
        <Layout version="messy" active={version === "messy"}>
          <Messy ways={shown} />
        </Layout>
        <Layout version="strategy" active={version === "strategy"}>
          <Strategy ways={shown} />
        </Layout>
      </div>

      <div className="flex items-center justify-between gap-x-6 gap-y-3 border-t max-sm:flex-wrap border-editor-line p-4 sm:px-6">
        {/* Silent until somebody presses a button. */}
        <p role="status" aria-live={touched ? "polite" : "off"} className={`min-h-10 content-center text-sm font-medium sm:flex-1 ${changed ? "text-amber" : "text-white"}`}>
          {captions[version][changed ? 1 : 0]}
        </p>
        <button
          type="button"
          onClick={() => {
            setTouched(true);
            setChanged(!changed);
          }}
          className="inline-flex h-10 w-48 shrink-0 items-center justify-center gap-2 rounded-md border border-on-dark-muted text-sm font-semibold text-white press hover:border-white hover:bg-white hover:text-ink"
        >
          {changed ? <Undo2 aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" />}
          {changed ? "Take it back" : "Add drone delivery"}
        </button>
      </div>
    </div>
  );
}

function Layout({ version, active, children }: { version: Version; active: boolean; children: ReactNode }) {
  return (
    <div
      data-version={version}
      role="group"
      aria-label={`${titles[version]} code`}
      aria-hidden={!active}
      className="group/layout col-start-1 row-start-1 min-w-0 self-center transition-[opacity,visibility] duration-300 aria-hidden:invisible aria-hidden:opacity-0"
    >
      {children}
    </div>
  );
}

/** A piece of code that both versions have. Its twin takes over at once when the version changes. */
function Rule({ id, way, children }: { id: string; way: Way; children: ReactNode }) {
  return (
    <span data-rule={`${way.name}-${id}`} className={`relative z-10 inline-block rounded-sm px-1.5 group-aria-hidden/layout:opacity-0 ${way.color}`}>
      {children}
    </span>
  );
}

function Messy({ ways }: { ways: Way[] }) {
  const method = (head: string, id: "price" | "days") => (
    <div className="mt-3">
      <p>{head} {"{"}</p>
      <p className="pl-[2ch]">return switch (method) {"{"}</p>
      {ways.map((way) => (
        <p key={way.name} className={`pl-[4ch] whitespace-nowrap max-[22.5rem]:pl-[2ch] ${way === drone ? "edited" : ""}`}>
          case {way.constant} -&gt; <Rule id={id} way={way}>{way[id]}</Rule>;
        </p>
      ))}
      <p className="pl-[2ch]">{"};"}</p>
      <p>{"}"}</p>
    </div>
  );
  return (
    <div className="mx-auto w-fit">
      <p className="flex flex-wrap items-center gap-x-[1ch] gap-y-1">
        enum Method {"{"}
        {ways.map((way, index) => (
          <span key={way.name} className={way === drone ? "edited" : ""}><Rule id="name" way={way}>{way.constant}</Rule>{index < ways.length - 1 && ","}</span>
        ))}
        {"}"}
      </p>
      {method("int price(Method method, int kg)", "price")}
      {method("int days(Method method)", "days")}
    </div>
  );
}

function Strategy({ ways }: { ways: Way[] }) {
  return (
    <div>
      <div className="mx-auto w-fit rounded-md border border-on-dark-muted px-4 py-2.5">
        <p className="text-white">interface Shipping</p>
        <p>int price(int kg);</p>
        <p>int days();</p>
      </div>
      {/* As in the lessons' diagrams: a dashed line with a triangle means "implements". */}
      <div aria-hidden className="relative h-10">
        <svg viewBox="0 0 16 12" className="absolute top-0 left-1/2 z-10 h-3 w-4 -translate-x-1/2 fill-editor stroke-on-dark-muted"><path d="M8 1L15 11H1Z" /></svg>
        <span className="absolute top-3 left-1/2 h-3 border-l border-dashed border-on-dark-muted max-sm:h-7" />
        <span className="absolute inset-x-[16.6%] top-6 h-4 border-x border-t border-dashed border-on-dark-muted max-sm:hidden" />
        <span className="absolute top-6 left-1/2 h-4 border-l border-dashed border-on-dark-muted max-sm:hidden" />
      </div>
      <ul className="grid gap-3 sm:grid-cols-3">
        {ways.map((way) => (
          <li
            key={way.name}
            aria-label={way.name}
            className={`grid grid-cols-[auto_1fr] content-start items-center gap-x-3 gap-y-1.5 rounded-md border bg-editor-deep p-3 sm:grid-cols-1 lg:max-xl:p-2 sm:gap-y-0 ${way === drone ? "new-class border-amber" : "border-editor-line"}`}
          >
            <p className="max-sm:col-span-2">class <Rule id="name" way={way}>{way.name}</Rule></p>
            <p className="sm:mt-2">price</p>
            <p><Rule id="price" way={way}>{way.price}</Rule></p>
            <p className="sm:mt-2">days</p>
            <p><Rule id="days" way={way}>{way.days}</Rule></p>
          </li>
        ))}
        {ways.length < 3 && <li aria-hidden className="grid min-h-27.5 place-items-center rounded-md border border-dashed border-editor-line p-3 text-center font-sans">Room for the next one</li>}
      </ul>
    </div>
  );
}
