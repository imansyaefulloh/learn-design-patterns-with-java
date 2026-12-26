import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { lessonAfter } from "@/features/progress/nextLesson";
import { FEEDBACK_URL } from "@/lib/links";
import { availableSlugs } from "./lessons";

/** Where to go once a lesson is finished. */
export function DoneBar({ slug }: { slug: string }) {
  const next = lessonAfter(slug, availableSlugs);
  return (
    <div className="code-swap flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-editor-line bg-editor px-4 py-2 text-sm text-on-dark dark-area">
      {next ? (
        <Link to={`/patterns/${next.slug}`} className="flex items-center gap-1.5 font-semibold text-amber underline-offset-4 hover:underline">
          Continue with {next.title} <ArrowRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <p className="font-semibold text-amber">That was the last one. You've finished every pattern!</p>
      )}
      <a href={FEEDBACK_URL} target="_blank" rel="noreferrer" className="ml-auto text-on-dark-muted underline underline-offset-4 hover:text-white">
        Give feedback
      </a>
    </div>
  );
}
