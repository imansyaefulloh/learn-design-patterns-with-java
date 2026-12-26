import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { JavaCode } from "@/components/JavaCode";
import { SiteHeader } from "@/components/SiteHeader";
import { Answer, Text } from "@/features/practice/Answer";
import { PracticeEnd } from "@/features/practice/PracticeEnd";
import { questions, titleOf } from "@/features/practice/questions";
import { NotFoundPage } from "./NotFoundPage";

const step = "inline-flex h-10 items-center gap-2 rounded-md border border-input bg-card px-4 text-sm font-medium transition-colors hover:bg-secondary";

/** "Which pattern fits?" One question at a time. Answers are kept only while the page is open. */
export function PracticePage() {
  const { number = "1" } = useParams();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [justAnswered, setJustAnswered] = useState<string>();
  const heading = useRef<HTMLHeadingElement>(null);
  const opened = useRef(number);

  // The link that led here is gone or has changed, so keyboards and screen readers continue at the top.
  useEffect(() => {
    if (opened.current === number) return;
    opened.current = number;
    heading.current?.focus({ preventScroll: true });
  }, [number]);

  const position = /^\d+$/.test(number) ? Number(number) : 0;
  const question = questions[position - 1];
  if (!question) return <NotFoundPage />;
  const chosen = answers[question.id];
  const last = position === questions.length;

  return (
    <>
      <title>{`Which pattern fits? Question ${position} | Learn Design Patterns with Java`}</title>
      <meta name="description" content="Practice recognizing design patterns: read a short piece of Java code and choose the pattern that fits." />
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-6 py-8 lg:py-10">
        {/* Which questions were answered, not how. */}
        <div aria-hidden className="mb-5 flex gap-1">
          {questions.map(({ id }, index) => (
            <span
              key={id}
              className={`h-1.5 flex-1 rounded-sm transition-colors duration-300 ${index === position - 1 ? "bg-amber" : answers[id] ? "bg-primary" : "bg-border"}`}
            />
          ))}
        </div>
        <p className="text-sm font-medium text-muted-foreground">Question {position} of {questions.length}</p>
        <h1 ref={heading} tabIndex={-1} className="mt-1 text-3xl font-semibold tracking-tight">Which pattern fits?</h1>
        <div className="mt-6 grid items-start gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
          <div
            role="region"
            aria-label="Java code"
            tabIndex={0}
            className="code-area overflow-x-auto rounded-lg bg-editor p-5 text-[13px] leading-[1.6] text-on-dark dark-area"
          >
            <pre className="font-mono"><JavaCode code={question.code} /></pre>
          </div>
          <div>
            <h2 className="text-sm font-semibold">What's about to change</h2>
            <p className="mt-1 mb-6 text-lg leading-relaxed"><Text>{question.change}</Text></p>
            {chosen ? (
              <Answer key={question.id} question={question} chosen={chosen} takeFocus={justAnswered === question.id} />
            ) : (
              <div role="group" aria-labelledby="choices-title">
                <h2 id="choices-title" className="font-semibold">Which pattern fits best?</h2>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {question.choices.map(({ pattern }) => (
                    <button
                      key={pattern}
                      type="button"
                      onClick={() => {
                        setAnswers({ ...answers, [question.id]: pattern });
                        setJustAnswered(question.id);
                      }}
                      className="press min-h-12 rounded-md border border-input bg-card px-4 py-2 text-left font-medium hover:border-foreground"
                    >
                      {titleOf(pattern)}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {last && chosen && <PracticeEnd answers={answers} />}
            <nav aria-label="Questions" className="mt-8 flex justify-between gap-3">
              {position > 1 && (
                <Link to={`/practice/${position - 1}`} aria-label="Previous question" className={step}>
                  <ArrowLeft aria-hidden className="size-4" /> Previous
                </Link>
              )}
              {!last && (
                <Link
                  to={`/practice/${position + 1}`}
                  aria-label={chosen ? "Next question" : "Skip to the next question"}
                  className={`${step} ml-auto ${chosen ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90" : ""}`}
                >
                  {chosen ? "Next question" : "Skip"} <ArrowRight aria-hidden className="size-4" />
                </Link>
              )}
            </nav>
          </div>
        </div>
      </main>
    </>
  );
}
