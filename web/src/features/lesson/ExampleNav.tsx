import { Check } from "lucide-react";
import { Link } from "react-router";
import { isDone } from "@/features/progress/progressStore";
import { examplesOf, loadLesson, type Lesson } from "./lessons";

/** Fetches an example a moment before it is opened. If that fails, opening it tries again. */
function preload(id: string) {
  loadLesson(id).catch(() => {});
}

/** Switches between a pattern's examples. The open one may be finished before that is saved. */
export function ExampleNav({ lesson, done }: { lesson: Lesson; done: boolean }) {
  return (
    <nav aria-label="Examples" className="px-6 pb-5">
      <ul className="grid grid-cols-3 gap-2">
        {examplesOf(lesson.slug).map(({ id, title }, index) => {
          const open = id === lesson.id;
          return (
            <li key={id}>
              <Link
                to={`/patterns/${id}`}
                onPointerEnter={() => preload(id)}
                onFocus={() => preload(id)}
                aria-current={open ? "page" : undefined}
                className="block h-full rounded-md border bg-card transition-colors px-3 py-2 text-sm leading-snug font-medium hover:border-foreground aria-[current]:border-foreground aria-[current]:bg-primary aria-[current]:text-primary-foreground"
              >
                <span className="flex items-center justify-between text-xs font-normal opacity-80">
                  Example {index + 1}{" "}
                  {(open ? done : isDone(id)) && <Check role="img" aria-label="Done" strokeWidth={3} className="size-3.5" />}
                </span>
                {title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
