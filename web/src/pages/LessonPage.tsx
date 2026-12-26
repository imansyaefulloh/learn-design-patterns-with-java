import { useParams } from "react-router";
import { LessonHeader } from "@/features/lesson/LessonHeader";
import { examplesOf } from "@/features/lesson/lessons";
import { findPattern } from "@/features/lesson/patterns";
import type { LessonLoader } from "./lessonLoader";
import { NotFoundPage } from "./NotFoundPage";

/** Shown once the loader has done its work, so there is nothing to wait for here. */
export function LessonPage({ loader }: { loader: LessonLoader }) {
  const { slug, example: number } = useParams();
  const pattern = findPattern(slug);
  const example = examplesOf(slug ?? "").find(({ id }) => id === (number ? `${slug}/${number}` : slug));
  if (!pattern || !example) return <NotFoundPage />;

  const { View } = loader;
  const lesson = loader.lesson(example.id);
  const extra = example.id !== pattern.slug;
  return (
    <>
      <title>{`${pattern.title} pattern in Java${extra ? `: ${example.title}` : ""} | Learn Design Patterns with Java`}</title>
      <meta
        name="description"
        content={
          extra
            ? `Practice the ${pattern.title} pattern with another example: ${example.title}.`
            : `${pattern.summary} Learn it by fixing real Java code in your browser.`
        }
      />
      {View && lesson ? (
        <View key={example.id} lesson={lesson} pattern={pattern} />
      ) : (
        <>
          <LessonHeader pattern={pattern} />
          <main className="p-6">
            <p>This lesson couldn't be loaded. Check your connection and reload the page.</p>
          </main>
        </>
      )}
    </>
  );
}
