import { TryDiagram } from "./TryDiagram";

const questions = [
  {
    question: "How much Java do I need to know?",
    answer: "Classes, interfaces and inheritance.",
    more: "If you can read a small program and change it, you're ready. You don't need any experience with design patterns.",
  },
  {
    question: "Where is my code saved?",
    answer: "In this browser, on this device.",
    more: "Come back tomorrow and it's still there. Clearing your browser's data removes it, and it doesn't follow you to another device.",
  },
  {
    question: "What happens when I press Run?",
    answer: "It runs on our server, sealed off.",
    more: "Your code gets its own container without internet access, and is deleted right after. We don't store it.",
  },
  {
    question: "Which pattern should I start with?",
    answer: "Strategy.",
    more: "It's useful almost everywhere, and several other patterns are easier to understand once you know it. After that, follow whatever you're curious about.",
  },
];

/** Four short answers don't need to be hidden, so nobody has to open them. */
export function Questions() {
  return (
    <section id="questions" aria-labelledby="questions-title" className="bg-card">
      <div className="mx-auto max-w-6xl px-6 py-14 lg:py-16">
        <h2 id="questions-title" className="reveal text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">Questions before you start</h2>
        <dl className="mt-7 grid gap-x-10 sm:grid-cols-2 lg:mt-8 lg:grid-cols-4 lg:gap-x-8">
          {questions.map(({ question, answer, more }) => (
            <div key={question} className="reveal border-t py-5">
              <dt className="text-sm font-medium text-muted-foreground">{question}</dt>
              <dd className="mt-1.5">
                <p className="text-xl leading-tight font-semibold tracking-tight text-balance">{answer}</p>
                <p className="mt-2 max-w-md text-[0.9375rem] leading-normal text-muted-foreground">{more}</p>
              </dd>
            </div>
          ))}
        </dl>
        <TryDiagram />
      </div>
    </section>
  );
}
