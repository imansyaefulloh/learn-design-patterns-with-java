import { Children, createContext, useContext, useEffect, useEffectEvent, useLayoutEffect, useRef, type ComponentProps } from "react";
import { flushSync } from "react-dom";

/** Whether the explanation of the solution is open. Lesson files render the section, so it can't get this as props. */
export const WhatChangedContext = createContext({ open: true, onOpen: () => {} });

/** The section that explains the solution. Closed until the learner wants it. */
export function WhatChanged({ children }: ComponentProps<"section">) {
  const { open, onOpen } = useContext(WhatChangedContext);
  const section = useRef<HTMLElement>(null);
  const invitation = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLDivElement>(null);
  /** The learner opened it right here, so the text simply unfolds below the heading. */
  const openedHere = useRef(false);
  const wasClosed = useRef(false);
  const [heading, ...rest] = Children.toArray(children);

  // Set by hand, because React only knows a "hidden" that page search can't look into.
  useLayoutEffect(() => {
    if (!section.current || !invitation.current || !text.current) return;
    const toggle = () => {
      if (invitation.current) invitation.current.hidden = open;
      if (open) text.current?.removeAttribute("hidden");
      else text.current?.setAttribute("hidden", "until-found");
    };
    if (open && wasClosed.current && !openedHere.current) growInPlace(section.current, toggle);
    else toggle();
    wasClosed.current = !open;
  }, [open]);

  function openHere() {
    openedHere.current = true;
    flushSync(onOpen);
  }

  const found = useEffectEvent(openHere);
  useEffect(() => {
    const element = text.current;
    const listener = () => found();
    element?.addEventListener("beforematch", listener);
    return () => element?.removeEventListener("beforematch", listener);
  }, []);

  return (
    <section ref={section}>
      {heading}
      <div ref={invitation} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg border bg-card px-4 py-3">
        <span>Try the task first. This explains the solution.</span>
        <button
          type="button"
          onClick={() => {
            openHere();
            // The button is gone now, so the keyboard continues at the heading.
            section.current?.querySelector("h2")?.focus({ preventScroll: true });
          }}
          className="rounded-md border border-input px-3 py-1.5 text-sm font-medium transition-colors hover:bg-secondary"
        >
          Show the explanation
        </button>
      </div>
      <div ref={text}>{rest}</div>
    </section>
  );
}

/** Makes a change to the section. What the learner sees below it stays where it is, unless the section itself is in focus. */
function growInPlace(section: HTMLElement, change: () => void) {
  // The pane scrolls on wide screens and the whole page on narrow ones.
  const pane = section.closest<HTMLElement>(".lesson-pane");
  const paneScrolls = pane !== null && getComputedStyle(pane).overflowY === "auto";
  const scroller = paneScrolls ? pane : document.documentElement;
  const middle = (paneScrolls ? pane.getBoundingClientRect().top : 0) + scroller.clientHeight / 2;

  const before = section.getBoundingClientRect();
  if (before.bottom > middle) return change();

  // Some browsers correct the position themselves, which would add to this correction.
  scroller.style.overflowAnchor = "none";
  change();
  const growth = section.getBoundingClientRect().height - before.height;
  scroller.scrollTo({ top: scroller.scrollTop + growth, behavior: "instant" });
  requestAnimationFrame(() => (scroller.style.overflowAnchor = ""));
}
