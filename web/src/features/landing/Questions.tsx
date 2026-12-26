import { ChevronDown } from "lucide-react";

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
    <section id="questions" aria-labelledby="questions-title" className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-x-10 gap-y-8 px-6 py-16 lg:grid-cols-[14rem_1fr] lg:py-24">
        <h2 id="questions-title" className="text-3xl font-semibold tracking-tight">Questions</h2>
        <div className="divide-y border-y">
          {questions.map(({ question, answer }) => (
            <details key={question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <p className="max-w-2xl pb-5 leading-relaxed text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
