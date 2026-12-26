import { useEffect, useEffectEvent, useState } from "react";
import { flushSync } from "react-dom";
import { useParams } from "react-router";
import { examplesOf, loadLesson, type Example, type Lesson } from "@/features/lesson/lessons";
import { LessonHeader } from "@/features/lesson/LessonHeader";
import { LessonView } from "@/features/lesson/LessonView";
import { findPattern, type Pattern } from "@/features/lesson/patterns";
import { crossFade } from "@/lib/crossFade";
import { NotFoundPage } from "./NotFoundPage";

const EXAMPLES = 'nav[aria-label="Examples"]';

export default function LessonPage() {
  const { slug, example: number } = useParams();
  const pattern = findPattern(slug);
  const example = examplesOf(slug ?? "").find(({ id }) => id === (number ? `${slug}/${number}` : slug));
  if (!pattern || !example) return <NotFoundPage />;
  return <LoadedLesson pattern={pattern} example={example} />;
}

function LoadedLesson({ pattern, example }: { pattern: Pattern; example: Example }) {
  // Stays the previous lesson until the next one is ready, so the page is never empty in between.
  const [shown, setShown] = useState<{ lesson: Lesson; pattern: Pattern } | "failed">();
  const switching = shown !== undefined && shown !== "failed" && shown.lesson.id !== example.id;

  const show = useEffectEvent((lesson: Lesson, isCurrent: () => boolean) => {
    if (shown === undefined) {
      setShown({ lesson, pattern });
      return;
    }
    crossFade(() => {
      if (!isCurrent()) return;
      const choseExample = document.activeElement?.closest(EXAMPLES) != null;
      flushSync(() => setShown({ lesson, pattern }));
      window.scrollTo({ top: 0, behavior: "instant" });
      if (choseExample) document.querySelector<HTMLElement>(`${EXAMPLES} [aria-current]`)?.focus({ preventScroll: true });
    });
  });

  useEffect(() => {
    let current = true;
    loadLesson(example.id).then(
      (loaded) => current && show(loaded, () => current),
      () => current && setShown("failed"),
    );
    return () => {
      current = false;
    };
  }, [example.id]);

  const extra = example.id !== pattern.slug;
  return (
    <>
      <title>{`${pattern.title} pattern in Java${extra ? `: ${example.title}` : ""} | Learn Design Patterns with Java`}</title>
      <meta name="description" content={
          extra
            ? `Practice the ${pattern.title} pattern with another example: ${example.title}.`
            : `${pattern.summary} Learn it by fixing real Java code in your browser.`
        } />
      {(!shown || shown === "failed") && <LessonHeader pattern={pattern} />}
      {!shown && <p className="p-6 text-muted-foreground">Loading {pattern.title}…</p>}
      {shown === "failed" && (
        <main className="p-6">
          <p>This lesson couldn't be loaded. Check your connection and reload the page.</p>
        </main>
      )}
      {shown && shown !== "failed" && (
        <div aria-busy={switching} className="transition-opacity aria-busy:opacity-60 aria-busy:delay-300">
          <LessonView key={shown.lesson.id} lesson={shown.lesson} pattern={shown.pattern} />
        </div>
      )}
    </>
  );
}
