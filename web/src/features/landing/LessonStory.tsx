import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { Stage } from "./Stage";

const steps = [
  { name: "Problem", title: "Feel the problem", text: "Every lesson starts with code that works. Read it, run it, and find out why the next change will hurt." },
  { name: "Pattern", title: "Meet the pattern", text: "One idea and one diagram. Here, the tracker keeps a list, and tells everyone on it. Try it: choose who listens, then deliver the parcel." },
  { name: "Fix", title: "Fix it yourself", text: "Edit real files in your browser. Hints are there if you get stuck, and there's no timer." },
  { name: "Compare", title: "Run it, then compare", text: "See whether the output still matches. Then put your code next to a worked solution, and read when the pattern isn't worth it." },
];

/** What a lesson is like, told with a real one. */
export function LessonStory() {
  const wide = useMediaQuery("(min-width: 64rem)");
  return (
    <section aria-labelledby="steps-title" className="bg-card">
      <div className="mx-auto max-w-6xl px-6 pt-14 pb-16 lg:pt-24 lg:pb-16">
        <h2 id="steps-title" className="reveal max-w-3xl text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-5xl">
          You understand a pattern once you've needed it
        </h2>
        {wide ? <Scrolled /> : <Stepped />}
      </div>
    </section>
  );
}

/** The code stays in place, and changes as the steps scroll by. */
function Scrolled() {
  const list = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    // A step is current while it crosses the middle of the window.
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setCurrent([...(list.current?.children ?? [])].indexOf(entered.target));
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const step of list.current?.children ?? []) observer.observe(step);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-x-14">
      <ol ref={list} className="rail relative">
        {steps.map(({ title, text }, index) => (
          <li key={title} aria-current={index === current ? "step" : undefined} className="group/step flex min-h-[78vh] flex-col justify-center pl-9">
            <h3 className="text-3xl font-semibold tracking-tight text-muted-foreground transition-colors duration-300 group-aria-[current]/step:text-foreground">{title}</h3>
            <p className="mt-3 max-w-sm text-lg leading-relaxed text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
      <div className="sticky top-[max(1rem,calc(50vh-17.5rem))] my-[calc(39vh-17.5rem)]">
        <Stage step={current} />
      </div>
    </div>
  );
}

/** There's no room next to the code, so buttons take the place of scrolling. */
function Stepped() {
  const [current, setCurrent] = useState(0);
  const step = steps[current];
  return (
    <div className="mt-8">
      <ol className="grid grid-cols-4 gap-1.5">
        {steps.map(({ name }, index) => (
          <li key={name}>
            <button
              type="button"
              aria-current={index === current ? "step" : undefined}
              onClick={() => setCurrent(index)}
              className="group/step min-h-11 w-full pt-2 text-left text-sm font-semibold text-muted-foreground aria-[current]:text-foreground"
            >
              <span aria-hidden className="mb-2 block h-1 overflow-clip rounded-full bg-border">
                <span className={`block h-full origin-left bg-logo-part transition-[scale] duration-300 ${index <= current ? "" : "scale-x-0"}`} />
              </span>
              {name}
            </button>
          </li>
        ))}
      </ol>
      <div key={current} className="code-swap mt-5 min-h-36 sm:min-h-24">
        <h3 className="text-2xl font-semibold tracking-tight">{step?.title}</h3>
        <p className="mt-2 leading-relaxed text-muted-foreground">{step?.text}</p>
      </div>
      <Stage step={current} />
    </div>
  );
}
