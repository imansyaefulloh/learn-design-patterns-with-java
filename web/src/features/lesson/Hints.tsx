import { Children, isValidElement, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

/** Help with the task, one hint at a time. Lesson files render it. */
export function Hints({ children }: { children?: ReactNode }) {
  const [shown, setShown] = useState(0);
  const last = useRef<HTMLDivElement>(null);
  const hints = Children.toArray(children).filter(isValidElement);

  function showNext() {
    flushSync(() => setShown(shown + 1));
    // The button moves down or disappears, so keyboards and screen readers continue at the new hint.
    last.current?.focus({ preventScroll: true });
  }

  return (
    <div className="my-6 grid justify-items-start gap-3">
      {hints.slice(0, shown).map((hint, index) => (
        <div
          key={hint.key}
          ref={index === shown - 1 ? last : undefined}
          role="group"
          aria-labelledby={`hint-${index + 1}`}
          tabIndex={-1}
          className="w-full min-w-0 rounded-lg border bg-card px-4 pt-3 pb-1"
        >
          <span id={`hint-${index + 1}`} className="text-sm font-semibold">
            Hint {index + 1} of {hints.length}
          </span>
          {hint}
        </div>
      ))}
      {shown < hints.length && (
        <button
          type="button"
          onClick={showNext}
          className="rounded-md border border-input bg-card px-3 py-1.5 text-sm font-medium transition-colors hover:bg-secondary"
        >
          {shown === 0 ? "Show a hint" : "Show the next hint"}
        </button>
      )}
    </div>
  );
}

/** One hint in a lesson file. */
export const Hint = ({ children }: { children?: ReactNode }) => <>{children}</>;
