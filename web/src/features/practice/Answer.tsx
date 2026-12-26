import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { NONE, titleOf, type Choice, type Question } from "./questions";

/** Explains every choice, starting with the best one and the learner's. */
export function Answer({ question, chosen, takeFocus }: { question: Question; chosen: string; takeFocus: boolean }) {
  const { answer } = question;
  const heading = useRef<HTMLHeadingElement>(null);
  const rank = ({ pattern }: Choice) => (pattern === answer ? 0 : pattern === chosen ? 1 : 2);

  // The button that was pressed is gone, so keyboards and screen readers continue here.
  useEffect(() => {
    if (takeFocus) heading.current?.focus({ preventScroll: true });
  }, [takeFocus]);

  return (
    <div>
      <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold tracking-tight text-balance">
        {verdict(question, chosen)}
      </h2>
      <ul className="mt-4 divide-y border-y">
        {question.choices.toSorted((a, b) => rank(a) - rank(b)).map((choice) => (
          <li key={choice.pattern} className="py-3.5">
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">{titleOf(choice.pattern)}</span>
              {choice.pattern === answer && <Tag className="bg-primary text-primary-foreground">Fits best</Tag>}
              {choice.alsoFits && <Tag className="bg-secondary">Also reasonable</Tag>}
              {choice.pattern === chosen && <Tag className="border border-input">Your choice</Tag>}
            </p>
            <p className="mt-1 leading-relaxed text-muted-foreground"><Text>{choice.why}</Text></p>
          </li>
        ))}
      </ul>
      {answer !== NONE && (
        <Link to={`/patterns/${answer}`} className="mt-4 inline-flex items-center gap-1.5 font-medium underline underline-offset-4">
          Open the {titleOf(answer)} lesson <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}
    </div>
  );
}

function verdict({ answer, choices }: Question, chosen: string): string {
  const best = titleOf(answer);
  if (chosen === answer) return answer === NONE ? "Yes, no pattern is needed here." : `Yes, ${best} fits best.`;
  if (answer === NONE) return "No pattern is needed here.";
  if (!choices.find(({ pattern }) => pattern === chosen)?.alsoFits) return `${best} fits better here.`;
  const own = chosen === NONE ? "Doing without a pattern" : titleOf(chosen);
  return `${own} works too. ${best} fits a little better.`;
}

const Tag = ({ className, children }: { className: string; children: string }) => (
  <span className={`rounded-sm px-1.5 py-0.5 text-xs font-medium ${className}`}>{children}</span>
);

/** Shows `code` and *stress* the way lesson texts do. */
export function Text({ children }: { children: string }) {
  return children.split(/(`[^`]+`|\*[^*]+\*)/).map((part, index) => {
    if (part.startsWith("`")) return <code key={index} className="rounded-sm bg-muted px-1 py-0.5 text-[0.88em] wrap-anywhere text-foreground">{part.slice(1, -1)}</code>;
    return part.startsWith("*") ? <em key={index}>{part.slice(1, -1)}</em> : part;
  });
}
