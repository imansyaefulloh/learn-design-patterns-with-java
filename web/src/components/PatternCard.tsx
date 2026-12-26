import { ArrowUpRight, Check } from "lucide-react";
import type { CSSProperties } from "react";
import { Link } from "react-router";
import type { Category, Pattern } from "@/features/lesson/patterns";
import type { PatternProgress } from "@/features/progress/patternProgress";
import { PatternGlyph } from "./PatternGlyph";

const glyphColor: Record<Category, string> = { creational: "text-creational", structural: "text-structural", behavioral: "text-behavioral" };
const hover: Record<Category, string> = { creational: "hover:bg-creational-fill", structural: "hover:bg-structural-fill", behavioral: "hover:bg-behavioral-fill" };

type Props = { pattern: Pattern; progress: PatternProgress; /** Whether its drawing plays by itself, once. */ plays?: boolean };

/** A tile on the wall of patterns. On phones, it's a row. */
export function PatternCard({ pattern, progress, plays }: Props) {
  const content = (
    <>
      <PatternGlyph
        moves
        slug={pattern.slug}
        className={`${plays ? "plays" : ""} size-14 shrink-0 transition-[color,scale] duration-200 group-hover:text-white motion-safe:group-hover:scale-110 sm:size-20 ${glyphColor[pattern.category]}`}
      />
      <div className="min-w-0 flex-1 sm:mt-auto sm:flex-none">
        <h4 className="text-lg leading-tight font-semibold">{pattern.title}</h4>
        <Status progress={progress} />
        <p className="mt-1.5 text-sm leading-snug text-muted-foreground transition-colors duration-200 group-hover:text-white">{pattern.summary}</p>
      </div>
    </>
  );
  const layout = "flex h-full items-center gap-5 p-5 sm:min-h-60 sm:flex-col sm:items-start";
  return (
    <li style={{ "--name": `tile-${pattern.slug}` } as CSSProperties} className="tile sorted reveal bg-card shadow-[0_0_0_1px_var(--border)]">
      {progress.total === 0 ? (
        <div className={layout}>{content}</div>
      ) : (
        <Link
          to={`/patterns/${pattern.slug}`}
          className={`group relative ${layout} -outline-offset-4 transition-colors duration-200 hover:text-white ${hover[pattern.category]}`}
        >
          {content}
          <ArrowUpRight aria-hidden className="tile-arrow absolute top-5 right-5 size-6 max-sm:hidden" />
        </Link>
      )}
    </li>
  );
}

function Status({ progress: { done, started, total } }: { progress: PatternProgress }) {
  if (total === 0) return <p className="mt-1 text-xs text-muted-foreground">Coming soon</p>;
  if (done > 0) {
    return (
      <p className="mt-1 flex items-center gap-1 text-xs font-semibold">
        {done === total && <Check aria-hidden className="size-3.5" strokeWidth={3} />} {done} of {total} done
      </p>
    );
  }
  return started > 0 && <p className="mt-1 text-xs font-semibold">In progress</p>;
}
