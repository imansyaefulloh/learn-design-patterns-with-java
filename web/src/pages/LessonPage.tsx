import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { availableSlugs, loadLesson, type Lesson } from "@/features/lesson/lessons";
import { LessonHeader } from "@/features/lesson/LessonHeader";
import { LessonView } from "@/features/lesson/LessonView";
import { findPattern, type Pattern } from "@/features/lesson/patterns";
import { NotFoundPage } from "./NotFoundPage";

export default function LessonPage() {
  const pattern = findPattern(useParams().slug);
  if (!pattern || !availableSlugs.has(pattern.slug)) return <NotFoundPage />;
  return <LoadedLesson key={pattern.slug} pattern={pattern} />;
}

function LoadedLesson({ pattern }: { pattern: Pattern }) {
  const [lesson, setLesson] = useState<Lesson | "failed">();

  useEffect(() => {
    let current = true;
    loadLesson(pattern.slug).then(
      (loaded) => current && setLesson(loaded),
      () => current && setLesson("failed"),
    );
    return () => {
      current = false;
    };
  }, [pattern.slug]);

  return (
    <>
      <title>{`${pattern.title} pattern in Java | Learn Design Patterns with Java`}</title>
      <meta name="description" content={`${pattern.summary} Learn it by fixing real Java code in your browser.`} />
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
