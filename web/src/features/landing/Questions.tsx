import { ArrowRight, ChevronDown } from "lucide-react";
import { Link } from "react-router";

const questions = [
  {
    question: "How much Java do I need to know?",
    answer: "Classes, interfaces and inheritance. If you can read a small program and change it, you're ready. You don't need any experience with design patterns, or with the diagrams: a short guide explains how to read them.",
  },
  {
    question: "Where is my code saved?",
    answer: "In this browser, on this device. Come back tomorrow and it's still there. Clearing your browser's data removes it, and it doesn't follow you to another device.",
  },
  {
    question: "What happens when I press Run?",
    answer: "Your code goes to our server, runs in its own sealed-off container without internet access, and is deleted right after. We don't store it.",
  },
  {
    question: "Which pattern should I start with?",
    answer: "Strategy. It's useful almost everywhere, and several other patterns are easier to understand once you know it. After that, follow whatever you're curious about.",
  },
];

export function Questions() {
  return (
    <section id="questions" aria-labelledby="questions-title" className="bg-card">
      <div className="mx-auto grid max-w-6xl gap-x-10 gap-y-8 px-6 py-16 lg:grid-cols-[17rem_1fr] lg:py-24">
        <h2 id="questions-title" className="reveal text-4xl leading-[1.05] font-semibold tracking-[-0.03em]">Questions</h2>
        <div>
          <div className="divide-y border-y">
            {questions.map(({ question, answer }) => (
              <details key={question} className="reveal unfold group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                  {question}
                  <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="max-w-2xl pb-5 leading-relaxed text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
          <DiagramGuideCard />
        </div>
      </div>
    </section>
  );
}

const symbols = [
  { name: "extends", picture: <path d="M2 10H46M47 3L61 10L47 17Z" /> },
  { name: "implements", picture: <><path d="M2 10H46" strokeDasharray="5 4" /><path d="M47 3L61 10L47 17Z" /></> },
  { name: "uses", picture: <path d="M2 10H60M51 3L61 10L51 17" /> },
];

/** Always visible, because people who don't know the diagrams may not think of asking. */
function DiagramGuideCard() {
  return (
    <Link
      to="/diagrams"
      className="reveal group mt-10 grid items-center gap-x-10 gap-y-5 rounded-lg border bg-background p-6 transition-colors hover:border-foreground sm:grid-cols-[1fr_auto]"
    >
      <div>
        <h3 className="text-xl font-semibold tracking-tight">Never seen a class diagram?</h3>
        <p className="mt-1.5 max-w-md leading-relaxed text-muted-foreground">
          Every pattern has one. You only need five symbols, and a short guide explains each with a picture and Java code.
        </p>
        <p className="mt-4 flex items-center gap-2 font-semibold underline underline-offset-4">
          Learn to read the diagrams
          <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
        </p>
      </div>
      <ul aria-hidden className="space-y-3 text-sm font-medium max-sm:order-first">
        {symbols.map(({ name, picture }) => (
          <li key={name} className="flex items-center gap-4">
            <svg viewBox="0 0 64 20" className="h-5 w-16 fill-none stroke-current stroke-[1.5]">{picture}</svg>
            {name}
          </li>
        ))}
      </ul>
    </Link>
  );
}
