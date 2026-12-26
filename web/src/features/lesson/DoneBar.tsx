import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { isDone } from "@/features/progress/progressStore";
import { lessonAfter } from "@/features/progress/nextLesson";
import { FEEDBACK_URL } from "@/lib/links";
import { availableSlugs, examplesOf, type Lesson } from "./lessons";

/** Where to go once a lesson is finished. */
export function DoneBar({ lesson }: { lesson: Lesson }) {
  const next = lessonAfter(lesson.slug, availableSlugs);
  const example = examplesOf(lesson.slug).find(({ id }) => id !== lesson.id && !isDone(id));
  const finished = !next && (lesson.id === lesson.slug || isDone(lesson.slug));
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-editor-line bg-editor px-4 py-2 text-sm text-on-dark dark-area">
      {next && (
        <Link to={`/patterns/${next.slug}`} className="flex items-center gap-1.5 font-semibold text-amber underline-offset-4 hover:underline">
          Continue with {next.title} <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}
      {finished && <p className="font-semibold text-amber">That was the last one. You've finished every pattern!</p>}
      {example && (
        <Link to={`/patterns/${example.id}`} className="font-medium underline underline-offset-4 hover:text-white">
          Try another example: {example.title}
        </Link>
      )}
      <Link to="/practice" className="font-medium underline underline-offset-4 hover:text-white">
        Practice choosing patterns
      </Link>
      <a href={FEEDBACK_URL} target="_blank" rel="noreferrer" className="ml-auto text-on-dark-muted underline underline-offset-4 hover:text-white">
        Give feedback
      </a>
    </div>
  );
}
