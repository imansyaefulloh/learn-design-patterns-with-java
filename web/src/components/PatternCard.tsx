import { Check } from "lucide-react";
import { Link } from "react-router";
import type { Category, Pattern } from "@/features/lesson/patterns";
import { PatternGlyph } from "./PatternGlyph";

export type LessonStatus = "coming" | "open" | "started" | "done";

const glyphColor: Record<Category, string> = {
  creational: "text-creational bg-creational/8 group-hover:bg-creational group-hover:text-white",
  structural: "text-structural bg-structural/8 group-hover:bg-structural group-hover:text-white",
  behavioral: "text-behavioral bg-behavioral/8 group-hover:bg-behavioral group-hover:text-white",
};

export function PatternCard({ pattern, status }: { pattern: Pattern; status: LessonStatus }) {
  const content = (
    <>
      <span className={`grid size-16 shrink-0 place-items-center rounded-md transition-colors duration-200 ${glyphColor[pattern.category]}`}>
        <PatternGlyph slug={pattern.slug} className="size-10" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <h4 className="font-semibold">{pattern.title}</h4>
          <Status status={status} />
        </div>
        <p className="mt-1 text-sm leading-snug text-muted-foreground">{pattern.summary}</p>
      </div>
    </>
  );
  const layout = "flex h-full items-start gap-4 rounded-lg p-3";
  return (
    <li>
      {status === "coming" ? (
        <div className={layout}>{content}</div>
      ) : (
        <Link to={`/patterns/${pattern.slug}`} className={`group ${layout} transition-colors hover:bg-card`}>
          {content}
        </Link>
      )}
    </li>
  );
}

function Status({ status }: { status: LessonStatus }) {
  if (status === "open") return null;
  if (status === "coming") return <span className="text-xs text-muted-foreground">Coming soon</span>;
  if (status === "started") return <span className="text-xs font-medium text-muted-foreground">In progress</span>;
  return (
    <span className="flex items-center gap-1 text-xs font-semibold">
      <Check aria-hidden className="size-3.5" strokeWidth={3} /> Done
    </span>
  );
}
