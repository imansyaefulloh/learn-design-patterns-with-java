import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { examplesOf, loadLesson, type Example, type Lesson } from "@/features/lesson/lessons";
import { LessonHeader } from "@/features/lesson/LessonHeader";
import { LessonView } from "@/features/lesson/LessonView";
import { findPattern, type Pattern } from "@/features/lesson/patterns";
import { NotFoundPage } from "./NotFoundPage";

export default function LessonPage() {
  const { slug, example: number } = useParams();
  const pattern = findPattern(slug);
  const example = examplesOf(slug ?? "").find(({ id }) => id === (number ? `${slug}/${number}` : slug));
  if (!pattern || !example) return <NotFoundPage />;
  return <LoadedLesson key={example.id} pattern={pattern} example={example} />;
}

function LoadedLesson({ pattern, example }: { pattern: Pattern; example: Example }) {
  const [lesson, setLesson] = useState<Lesson | "failed">();

  useEffect(() => {
    let current = true;
    loadLesson(example.id).then(
      (loaded) => current && setLesson(loaded),
      () => current && setLesson("failed"),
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
      {(!lesson || lesson === "failed") && <LessonHeader pattern={pattern} />}
      {!lesson && <p className="p-6 text-muted-foreground">Loading {pattern.title}…</p>}
      {lesson === "failed" && (
        <main className="p-6">
          <p>This lesson couldn't be loaded. Check your connection and reload the page.</p>
        </main>
      )}
      {lesson && lesson !== "failed" && <LessonView lesson={lesson} pattern={pattern} />}
    </>
  );
}
