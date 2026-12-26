import { BookOpen, Code } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

type Pane = "read" | "code";
type Props = { title: string; explanation: ReactNode; code: ReactNode; actions: ReactNode; output: ReactNode };

const panes = [
  { id: "read", label: "Read", Icon: BookOpen },
  { id: "code", label: "Code", Icon: Code },
] as const;

/** One half of the lesson at a time, because phones have no room for both. */
export function NarrowLayout({ title, explanation, code, actions, output }: Props) {
  const [pane, setPane] = useState<Pane>("read");
  const text = useRef<HTMLDivElement>(null);
  /** What was in the middle of the screen while reading. The text above it may have grown since. */
  const place = useRef<{ element: Element; top: number }>(undefined);

  function show(next: Pane) {
    if (next === pane) return;
    if (next === "code") {
      const parts = [...(text.current?.querySelectorAll(".lesson-text > *") ?? [])];
      const element = parts.findLast((part) => part.getBoundingClientRect().top <= window.innerHeight / 2);
      place.current = element && { element, top: element.getBoundingClientRect().top };
    }
    setPane(next);
  }

  useLayoutEffect(() => {
    if (pane !== "read" || !place.current) return;
    const { element, top } = place.current;
    window.scrollBy({ top: element.getBoundingClientRect().top - top, behavior: "instant" });
  }, [pane]);

  return (
    <div data-pane={pane} className="flex min-h-0 flex-1 flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))]">
      <div ref={text} className={pane === "read" ? "" : "hidden"}>{explanation}</div>
      <div className={pane === "code" ? "code-area flex min-h-0 flex-1 flex-col overflow-y-auto bg-editor-deep" : "hidden"}>
        {/* The visible heading is in the hidden half. */}
        {pane === "code" && <h1 className="sr-only">{title}: code</h1>}
        <div className="min-h-64 flex-[3]">{code}</div>
        {actions}
        <div className="min-h-32 flex-[2]">{output}</div>
      </div>
      <div
        role="group"
        aria-label="Show"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 border-t border-editor-line bg-editor-deep pb-[env(safe-area-inset-bottom)] text-on-dark dark-area"
      >
        {panes.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={pane === id}
            onClick={() => show(id)}
            className="flex h-14 items-center justify-center gap-2 border-t-2 border-transparent font-semibold text-on-dark-muted -outline-offset-4 transition-colors aria-pressed:border-amber aria-pressed:bg-editor aria-pressed:text-white"
          >
            <Icon aria-hidden className="size-5" /> {label}
          </button>
        ))}
      </div>
    </div>
  );
}
