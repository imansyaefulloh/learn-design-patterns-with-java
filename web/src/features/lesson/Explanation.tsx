import type { Lesson } from "./lessons";

export function Explanation({ lesson }: { lesson: Lesson }) {
  const Diagram = ({ alt }: { alt: string }) => <img src={lesson.diagramUrl} alt={alt} className="my-5 w-full max-w-xl" />;
  return (
    <section aria-label="Explanation" className="lesson-text h-full overflow-auto px-6 pt-2 pb-12" tabIndex={0}>
      <lesson.Explanation components={{ Diagram }} />
    </section>
  );
}
