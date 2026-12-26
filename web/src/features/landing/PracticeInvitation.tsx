import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { JavaCode } from "@/components/JavaCode";

const code = `if (phase.equals("idle")) {
    phase = "washing";
} else if (phase.equals("washing")) {
    phase = "paused";
}`;

/** Leads to the questions about choosing a pattern. */
export function PracticeInvitation() {
  return (
    <section aria-labelledby="practice-title" className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-8 px-6 py-16 lg:grid-cols-2 lg:py-20">
        <div>
          <h2 id="practice-title" className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Which pattern fits?</h2>
          <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">
            At work, nobody tells you the name of the pattern. Practice with 25 short pieces of code. Sometimes, the best
            answer is no pattern at all.
          </p>
          <Link to="/practice" className="mt-6 inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
            Start practicing <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
        <div aria-hidden className="overflow-hidden rounded-lg bg-editor p-5 text-on-dark">
          <pre className="font-mono text-[13px] leading-relaxed"><JavaCode code={code} /></pre>
          <div className="mt-4 flex flex-wrap gap-2 text-sm font-medium">
            {["Command", "State", "Strategy", "No pattern needed"].map((name) => (
              <span key={name} className="rounded-md border border-editor-line px-3 py-1.5">{name}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
