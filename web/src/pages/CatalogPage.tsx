import { Closing } from "@/features/landing/Closing";
import { Hero } from "@/features/landing/Hero";
import { LessonStory } from "@/features/landing/LessonStory";
import { NavBar } from "@/features/landing/NavBar";
import { nextLesson } from "@/features/progress/nextLesson";
import { PatternLibrary } from "@/features/landing/PatternLibrary";
import { PracticeDeck } from "@/features/landing/PracticeDeck";
import { ProblemFinder } from "@/features/landing/ProblemFinder";
import { Questions } from "@/features/landing/Questions";
import { examplesOf } from "@/features/lesson/lessons";
import { patterns } from "@/features/lesson/patterns";
import { progressOf } from "@/features/progress/patternProgress";
import { FEEDBACK_URL, REPOSITORY_URL } from "@/lib/links";

export function CatalogPage() {
  // Read once here, so that searching doesn't read everything again with each letter.
  const progress = new Map(patterns.map(({ slug }) => [slug, progressOf(examplesOf(slug))]));
  const next = nextLesson(examplesOf);
  return (
    <>
      <title>Learn Design Patterns with Java</title>
      <meta
        name="description"
        content="Learn all 22 design patterns by fixing messy Java code in your browser. No sign-up."
      />
      <NavBar next={next} />
      <main>
        <Hero next={next} />
        <LessonStory />
        <ProblemFinder hasLesson={(slug) => examplesOf(slug).length > 0} />
        <PatternLibrary progress={progress} />
        <PracticeDeck />
        <Questions />
        <Closing next={next} />
      </main>
      <footer className="border-t border-editor-line bg-editor-deep text-on-dark-muted dark-area">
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
