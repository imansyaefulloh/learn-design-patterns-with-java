import { ArrowRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";

type Kind = "implements" | "extends" | "uses";

const triangle = "fill-background";
const relations: { kind: Kind; code: string; meaning: string; picture: ReactNode; /** The two boxes it connects. */ ends: string[] }[] = [
  {
    kind: "implements",
    code: "class LaserPrinter implements Printer",
    meaning: "A dashed line with an empty triangle. The triangle touches the interface.",
    picture: <><path d="M272 126V83" strokeDasharray="6 5" /><path d="M264 83L272 68L280 83Z" className={triangle} /></>,
    ends: ["LaserPrinter", "Printer"],
  },
  {
    kind: "extends",
    code: "class ColorPrinter extends LaserPrinter",
    meaning: "A solid line with an empty triangle. The triangle touches the more general class.",
    picture: <><path d="M132 152H189" /><path d="M189 144L204 152L189 160Z" className={triangle} /></>,
    ends: ["ColorPrinter", "LaserPrinter"],
  },
  {
    kind: "uses",
    code: "class Office { Printer printer; }",
    meaning: "A solid line with an open arrow. It points at the class that is used.",
    picture: <path d="M132 40H202M193 32L203 40L193 48" />,
    ends: ["Office", "Printer"],
  },
];

const boxes = [
  { name: "Office", x: 4, y: 14 },
  { name: "Printer", x: 208, y: 14, isInterface: true },
  { name: "ColorPrinter", x: 4, y: 126 },
  { name: "LaserPrinter", x: 208, y: 126 },
];

/** For people who never saw a class diagram: pick a line of Java, and see it in the drawing. */
export function TryDiagram() {
  const [kind, setKind] = useState<Kind>("implements");
  const chosen = relations.find((relation) => relation.kind === kind);
  return (
    <section aria-labelledby="diagram-title" className="reveal mt-4 grid overflow-clip rounded-xl border bg-background lg:grid-cols-2">
      <div className="flex flex-col p-5 sm:p-6 lg:px-8">
        <h3 id="diagram-title" className="text-2xl leading-tight font-semibold tracking-tight">Never seen a class diagram?</h3>
        <p className="mt-1.5 text-balance leading-relaxed text-muted-foreground">Every lesson has one. Pick a line of Java, and see it in the drawing.</p>
        <div className="mt-4 grid gap-1.5">
          {relations.map((relation) => (
            <button
              key={relation.kind}
              type="button"
              aria-pressed={relation.kind === kind}
              onClick={() => setKind(relation.kind)}
              onPointerEnter={(event) => event.pointerType === "mouse" && setKind(relation.kind)}
              className="flex min-h-11 flex-wrap items-baseline gap-x-3 rounded-md border bg-card px-4 py-2.5 text-left press aria-pressed:border-behavioral aria-pressed:shadow-[inset_3px_0_0_var(--behavioral)]"
            >
              <span className="w-24 text-sm font-semibold">{relation.kind}</span>{" "}
              <span className="font-mono text-xs leading-5 text-muted-foreground sm:text-[0.8125rem]">{relation.code}</span>
            </button>
          ))}
        </div>
        <Link to="/diagrams" className="group mt-5 inline-flex min-h-6 items-center gap-2 self-start font-semibold underline underline-offset-4 hover:decoration-2">
          Learn to read the diagrams
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </Link>
      </div>
      <div className="flex flex-col justify-center gap-3 border-t px-3 py-5 sm:p-6 lg:border-t-0 lg:border-l">
        <svg viewBox="0 10 340 172" role="img" aria-label="Office uses Printer. LaserPrinter implements Printer. ColorPrinter extends LaserPrinter." className="mx-auto w-full max-w-sm">
          {relations.map((relation) => (
            <g key={relation.kind} data-kind={relation.kind} data-chosen={relation.kind === kind} className="relation">{relation.picture}</g>
          ))}
          {boxes.map(({ name, x, y, isInterface }) => (
            <g key={name} data-chosen={chosen?.ends.includes(name)} className={`class-box ${isInterface ? "is-interface" : ""}`}>
              <rect x={x} y={y} width="128" height="52" rx="4" />
              {isInterface && <text x={x + 64} y={y + 21} className="text-[14px]">interface</text>}
              <text x={x + 64} y={y + (isInterface ? 40 : 31)} className="font-mono text-[15px] font-semibold">{name}</text>
            </g>
          ))}
        </svg>
        <p role="status" className="mx-auto min-h-[3lh] max-w-md text-center text-[0.9375rem] leading-normal text-muted-foreground sm:min-h-[2lh]">{chosen?.meaning}</p>
      </div>
    </section>
  );
}
