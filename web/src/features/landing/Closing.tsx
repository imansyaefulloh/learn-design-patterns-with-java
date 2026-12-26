import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { PatternGlyph } from "@/components/PatternGlyph";
import { patterns, type Category } from "@/features/lesson/patterns";
import type { NextLesson } from "@/features/progress/nextLesson";

const color: Record<Category, string> = { creational: "text-creational-on-dark", structural: "text-structural-on-dark", behavioral: "text-behavioral-on-dark" };
const rows = [patterns.slice(0, 11), patterns.slice(11)];

/** The end of the page. Scrolling moves the two rows of drawings, in opposite directions. */
export function Closing({ next }: { next: NextLesson | undefined }) {
  return (
    <section aria-labelledby="closing-title" className="overflow-x-clip bg-editor-deep py-16 text-center text-on-dark dark-area lg:py-24">
      <Row members={rows[0] ?? []} className="slide-left" />
      <div className="px-6 py-12 lg:py-16">
        <h2 id="closing-title" className="reveal text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-white sm:text-6xl">
          {next ? "Ready to fix some code?" : "You've fixed all of it"}
        </h2>
        <Link
          to={next ? `/patterns/${next.id}` : "/practice"}
          className="mt-8 inline-flex min-h-13 items-center gap-2.5 rounded-md bg-amber px-6 py-3 text-lg font-semibold text-ink press hover:bg-white"
        >
          {next ? `Open the ${next.pattern.title} lesson` : "Practice with short questions"} <ArrowRight aria-hidden className="arrow size-5" />
        </Link>
      </div>
      <Row members={rows[1] ?? []} className="slide-right" />
    </section>
  );
}

function Row({ members, className }: { members: typeof patterns; className: string }) {
  return (
    <div aria-hidden className={`${className} flex w-max gap-[max(2rem,4.4vw)]`}>
      {/* Twice, with gaps that grow, so the row is longer than any window. */}
      {[...members, ...members].map(({ slug, category }, index) => (
        <span key={index} className="group">
          <PatternGlyph slug={slug} className={`size-14 sm:size-20 ${color[category]}`} />
        </span>
      ))}
    </div>
  );
}
