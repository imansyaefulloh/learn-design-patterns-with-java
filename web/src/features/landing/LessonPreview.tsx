import { ThemedImage } from "@/components/ThemedImage";
import darkPicture from "./lesson-dark.webp";
import picture from "./lesson.webp";

const steps = [
  { title: "Feel the problem", text: "Run code that works, and find out why the next change will hurt." },
  { title: "Meet the pattern", text: "A short explanation and one diagram. No walls of theory." },
  { title: "Fix it yourself", text: "Edit real files in your browser. Hints are there if you get stuck." },
  { title: "Compare", text: "Put your code next to a worked solution, and read when the pattern isn't worth it." },
];

export function LessonPreview() {
  return (
    <section aria-labelledby="steps-title" className="bg-card">
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-16 lg:pt-16 lg:pb-24">
        <h2 id="steps-title" className="reveal max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          You understand a pattern once you've needed it
        </h2>
        <div className="mt-10 grid items-start gap-x-12 gap-y-10 lg:mt-14 lg:grid-cols-[17rem_1fr]">
          <ol className="grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-1">
            {steps.map(({ title, text }) => (
              <li key={title} className="reveal">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-1 leading-relaxed text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
          {/* On phones, only the explanation half is large enough to read. */}
          <ThemedImage
            src={picture}
            dark={darkPicture}
            width={2560}
            height={1600}
            loading="lazy"
            alt="A lesson: the explanation of Strategy on the left, and an editor with the solution and its output on the right."
            className="grow-in h-96 w-full rounded-lg border object-cover object-left-top sm:h-auto lg:rounded-xl"
          />
        </div>
      </div>
    </section>
  );
}
