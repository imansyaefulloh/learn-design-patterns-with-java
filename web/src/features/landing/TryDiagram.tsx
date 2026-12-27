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
    picture: <><path d="M272 166V86" strokeDasharray="6 5" /><path d="M264 86L272 71L280 86Z" className={triangle} /></>,
    ends: ["LaserPrinter", "Printer"],
  },
  {
    kind: "extends",
    code: "class ColorPrinter extends LaserPrinter",
    meaning: "A solid line with an empty triangle. The triangle touches the more general class.",
    picture: <><path d="M132 192H189" /><path d="M189 184L204 192L189 200Z" className={triangle} /></>,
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
  { name: "ColorPrinter", x: 4, y: 166 },
  { name: "LaserPrinter", x: 208, y: 166 },
];

/** For people who never saw a class diagram: pick a line of Java, and see it in the drawing. */
export function TryDiagram() {
  const [kind, setKind] = useState<Kind>("implements");
  const chosen = relations.find((relation) => relation.kind === kind);
  return (
    <section aria-labelledby="diagram-title" className="reveal mt-8 grid overflow-clip rounded-xl border bg-background lg:grid-cols-2">
      <div className="flex flex-col p-6 lg:p-10">
        <h3 id="diagram-title" className="text-2xl leading-tight font-semibold tracking-tight lg:text-3xl">Never seen a class diagram?</h3>
        <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">Every lesson has one. Pick a line of Java, and see it in the drawing.</p>
        <div className="mt-6 grid gap-2">
          {relations.map((relation) => (
            <button
              key={relation.kind}
              type="button"
              aria-pressed={relation.kind === kind}
              onClick={() => setKind(relation.kind)}
              onPointerEnter={(event) => event.pointerType === "mouse" && setKind(relation.kind)}
              className="rounded-md border bg-card px-4 py-3 text-left press aria-pressed:border-behavioral aria-pressed:shadow-[inset_3px_0_0_var(--behavioral)]"
            >
              <span className="font-semibold">{relation.kind}</span>{" "}
              <span className="block font-mono text-xs leading-5 text-muted-foreground sm:text-[0.8125rem]">{relation.code}</span>
            </button>
          ))}
        </div>
        <Link to="/diagrams" className="group mt-7 inline-flex min-h-6 items-center gap-2 self-start font-semibold underline underline-offset-4 hover:decoration-2 lg:mt-auto lg:pt-7">
          Learn to read the diagrams
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </Link>
      </div>
      <div className="flex flex-col justify-center gap-6 border-t px-3 py-6 sm:p-6 lg:border-t-0 lg:border-l lg:p-10">
        <svg viewBox="0 0 340 232" role="img" aria-label="Office uses Printer. LaserPrinter implements Printer. ColorPrinter extends LaserPrinter." className="mx-auto w-full max-w-lg">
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
        <p role="status" className="mx-auto min-h-[3lh] max-w-md text-center leading-relaxed text-muted-foreground sm:min-h-[2lh]">{chosen?.meaning}</p>
      </div>
    </section>
  );
}
