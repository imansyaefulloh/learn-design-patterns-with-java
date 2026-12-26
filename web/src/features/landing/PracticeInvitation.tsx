import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { JavaCode } from "@/components/JavaCode";

const code = `void pressStart() {
    if (phase.equals("idle")) {
        phase = "washing";
    } else if (phase.equals("washing")) {
        phase = "paused";
    } else if (phase.equals("paused")) {
        phase = "washing";
    }
}`;

const FITS = "State";
const choices: Record<string, string> = {
  Command: "Commands can store or undo button presses. But here, the same button means different things at different times.",
  State: "What the button does depends on the phase. Give each phase its own class, and it also decides which one comes next.",
  Strategy: "The classes would look similar. But a strategy is chosen from outside. Here, the machine moves itself to another phase.",
  "No pattern needed": "Three phases are still readable. But each new one adds a branch to every button, and one is easily forgotten.",
};

/** One question to try right here, and the way to the others. */
export function PracticeInvitation() {
  const [answer, setAnswer] = useState<string>();
  return (
    <section aria-labelledby="practice-title" className="bg-editor-deep text-on-dark dark-area">
      <div className="mx-auto grid max-w-6xl items-center gap-x-16 gap-y-10 px-6 py-16 lg:grid-cols-[5fr_7fr] lg:py-24">
        <div className="reveal">
          <h2 id="practice-title" className="text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-white sm:text-5xl">Which pattern fits?</h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-on-dark-muted">
            At work, nobody tells you the name of the pattern. Practice with 25 short pieces of code. Sometimes, the best
            answer is no pattern at all.
          </p>
          <Link to="/practice" className="mt-7 inline-flex h-12 items-center gap-2 rounded-md bg-amber px-5 font-semibold text-primary press hover:bg-white">
            Start practicing <ArrowRight aria-hidden className="arrow size-4" />
          </Link>
        </div>
        <div className="reveal min-w-0 rounded-xl border border-editor-line bg-editor p-5 sm:p-7">
          <p className="font-medium text-white">A washing machine gets a fourth phase, “delayed start”. What would you use?</p>
          <pre tabIndex={0} role="region" aria-label="Code of the washing machine" className="mt-4 overflow-x-auto font-mono text-xs leading-relaxed scheme-dark sm:text-[0.8125rem]"><JavaCode code={code} /></pre>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            {Object.keys(choices).map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={answer === name}
                onClick={() => setAnswer(name)}
                className="min-h-11 rounded-md border border-editor-line bg-editor-deep px-3 py-2 text-sm font-semibold text-white press hover:border-on-dark-muted aria-pressed:border-amber aria-pressed:bg-amber aria-pressed:text-primary"
              >
                {name}
              </button>
            ))}
          </div>
          {/* Room for the longest answer, so nothing below moves. */}
          <div className="mt-5 min-h-36 leading-relaxed sm:min-h-21">
            {!answer && <p className="text-on-dark-muted">Pick one to see why it fits, or why another one fits better. Nothing is scored.</p>}
            <div role="status">
              {answer && (
                <p key={answer} className="code-swap">
                  <strong className="font-semibold text-white">{answer === FITS ? `Yes, ${FITS} fits here.` : `${FITS} fits better here.`}</strong>{" "}
                  {choices[answer]}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
