import type { LessonStatus } from "@/components/PatternCard";
import { Hero } from "@/features/landing/Hero";
import { LessonSteps } from "@/features/landing/LessonSteps";
import { nextLesson } from "@/features/progress/nextLesson";
import { PatternLibrary } from "@/features/landing/PatternLibrary";
import { PracticeInvitation } from "@/features/landing/PracticeInvitation";
import { Questions } from "@/features/landing/Questions";
import { availableSlugs } from "@/features/lesson/lessons";
import { isDone, isStarted } from "@/features/progress/progressStore";
import { FEEDBACK_URL, REPOSITORY_URL } from "@/lib/links";

function statusOf(slug: string): LessonStatus {
  if (!availableSlugs.has(slug)) return "coming";
  if (isDone(slug)) return "done";
  return isStarted(slug) ? "started" : "open";
}

export function CatalogPage() {
  return (
    <>
      <title>Learn Design Patterns with Java</title>
      <meta
        name="description"
        content="Learn all 22 design patterns by fixing messy Java code in your browser. No sign-up."
      />
      <main>
        <Hero next={nextLesson(availableSlugs)} />
        <LessonSteps />
        <PatternLibrary statusOf={statusOf} />
        <PracticeInvitation />
        <Questions />
      </main>
      <footer className="bg-editor-deep text-on-dark-muted dark-area">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-x-8 gap-y-3 px-6 py-8 text-sm">
          <p>Learn Design Patterns with Java. Free to use, with public source code.</p>
          <nav aria-label="Footer" className="flex gap-6">
            <a href={REPOSITORY_URL} className="underline-offset-4 hover:text-white hover:underline">Source code</a>
            <a href={FEEDBACK_URL} className="underline-offset-4 hover:text-white hover:underline">Give feedback</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
