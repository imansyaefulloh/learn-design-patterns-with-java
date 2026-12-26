import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { NONE, questions, titleOf } from "./questions";

/** What to do after the last question. No score: the point is where to go next. */
export function PracticeEnd({ answers }: { answers: Record<string, string> }) {
  const open = questions.filter(({ id }) => !answers[id]);
  const again = questions.filter(({ id, answer, choices }) => {
    const chosen = choices.find(({ pattern }) => pattern === answers[id]);
    return answer !== NONE && chosen !== undefined && chosen.pattern !== answer && !chosen.alsoFits;
  });
  const firstOpen = questions.findIndex(({ id }) => !answers[id]) + 1;

  return (
    <section aria-labelledby="end-title" className="mt-8 rounded-lg border bg-card p-5">
      <h2 id="end-title" className="text-lg font-semibold tracking-tight">That was the last question</h2>
      {again.length > 0 && (
        <>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            You chose something else for {again.length === 1 ? "this pattern. Its lesson is" : "these patterns. Their lessons are"} worth another look:
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {again.map(({ id, answer }) => (
              <li key={id}>
                <Link to={`/patterns/${answer}`} className="press block rounded-md border border-input bg-background px-3 py-1.5 text-sm font-medium hover:border-foreground">
                  {titleOf(answer)}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      {open.length > 0 && (
        <p className="mt-3 leading-relaxed">
          {open.length === 1 ? "1 question is" : `${open.length} questions are`} still open.{" "}
          <Link to={`/practice/${firstOpen}`} className="font-medium underline underline-offset-4">Go to question {firstOpen}</Link>
        </p>
      )}
      <Link to="/" className="mt-4 inline-flex items-center gap-1.5 font-medium underline underline-offset-4">
        See all patterns <ArrowRight aria-hidden className="size-4" />
      </Link>
    </section>
  );
}
