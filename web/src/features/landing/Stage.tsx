import { Check, Lightbulb, TriangleAlert } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { JavaCode } from "@/components/JavaCode";
import { Delivery, Listeners, useTracker } from "./Listeners";
import { HEIGHT, storyLines, type Version } from "./parcelCode";

const at = (place: number) => ({ "--at": place }) as CSSProperties;

/** A small lesson window. Its code turns from messy to fixed on the way through the four steps. */
export function Stage({ step }: { step: number }) {
  const version: Version = step < 2 ? "messy" : "fixed";
  const tracker = useTracker();
  return (
    <div className="overflow-clip rounded-xl border border-editor-line bg-editor text-on-dark dark-area">
      <div className="flex h-11 items-center justify-between gap-4 bg-editor-deep pr-4 text-xs">
        <span className="flex h-full items-center border-b-2 border-amber px-4 font-mono text-white">{step === 1 ? "The idea" : "ParcelTracker.java"}</span>
        <span className="text-on-dark-muted max-sm:hidden">From the Observer lesson, shortened</span>
      </div>
      <div className="relative" style={{ height: `calc(${HEIGHT} * 1.5rem + 2rem)` }}>
        <Layer shown={step !== 1} step={step}>
          <pre tabIndex={0} role="region" aria-label="ParcelTracker.java" className="h-full overflow-x-auto font-mono text-xs leading-6 -outline-offset-2 scheme-dark sm:text-[0.8125rem]">
            {/* As wide as the longest line, because lines that move don't take up room. */}
            <span className="relative block h-full min-w-full" style={{ width: "calc(53ch + 2.5rem)" }}>
              {storyLines.map((line, index) => {
                const shown = line[version] !== undefined;
                const only = line.messy === undefined ? "fixed" : line.fixed === undefined ? "messy" : undefined;
                const marked = line.text !== "" && ((step === 0 && only === "messy") || (step === 2 && only === "fixed"));
                return (
                  <span
                    key={index}
                    data-shown={shown}
                    data-marked={marked ? only : undefined}
                    aria-hidden={!shown}
                    style={at(line[version] ?? line.messy ?? line.fixed ?? 0)}
                    className="story-line"
                  >
                    <JavaCode code={line.text} />
                  </span>
                );
              })}
            </span>
          </pre>
        </Layer>
        <Layer shown={step === 1}>
          <Listeners tracker={tracker} />
        </Layer>
      </div>
      <div className="relative h-44 border-t border-editor-line bg-editor-deep text-sm leading-relaxed sm:h-36">
        <Layer shown={step === 0}>
          <Note icon={<TriangleAlert aria-hidden />} title="It works. But who has to change?">
            The warehouse wants to know too? Edit this class. Some customers don't want emails? Edit it again.
          </Note>
        </Layer>
        <Layer shown={step === 1}>
          <Delivery tracker={tracker} />
        </Layer>
        <Layer shown={step === 2}>
          <Note icon={<Lightbulb aria-hidden />} title="Hint">
            Both calls pass on the same news. If both classes have the same method, one loop can tell everybody.
          </Note>
        </Layer>
        <Layer shown={step === 3}>
          <div role="group" aria-label="Output" className="px-4 py-3.5 sm:px-5">
            <p className="flex items-center gap-2 font-semibold text-white"><Check aria-hidden className="size-4 text-code-string" strokeWidth={3} /> Same output as before</p>
            <p className="mt-1 font-mono text-xs leading-5 text-on-dark">
              <span className="printed block">Email: your parcel P-17 is delivered</span>
              <span className="printed block">Support screen: P-17 -&gt; delivered</span>
            </p>
            <p className="printed mt-1.5 text-on-dark-muted">
              And the warehouse is one line in <code className="font-mono text-xs">Main</code>:{" "}
              <span className="font-mono text-xs"><JavaCode code="tracker.addListener(new Warehouse());" /></span>
            </p>
          </div>
        </Layer>
      </div>
    </div>
  );
}

/** Lies on top of the others, and fades when it isn't its turn. */
function Layer({ shown, step, children }: { shown: boolean; step?: number; children: ReactNode }) {
  return <div inert={!shown} aria-hidden={!shown} data-shown={shown} data-step={step} className="story-layer">{children}</div>;
}

function Note({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 px-4 py-4 sm:px-5 [&>svg]:mt-0.5 [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-amber">
      {icon}
      <div>
        <p className="font-semibold text-white">{title}</p>
        <p className="mt-1 max-w-lg text-on-dark-muted">{children}</p>
      </div>
    </div>
  );
}
