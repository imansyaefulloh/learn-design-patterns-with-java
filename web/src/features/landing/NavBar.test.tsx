import { act, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NextLesson } from "@/features/progress/nextLesson";
import { patterns } from "@/features/lesson/patterns";
import { NavBar } from "./NavBar";

type Entry = { target: Element; isIntersecting: boolean; boundingClientRect: { top: number } };
let watching: Map<Element, (entries: Entry[]) => void>;

beforeEach(() => {
  watching = new Map();
  vi.stubGlobal("IntersectionObserver", class {
    notify: (entries: Entry[]) => void;
    constructor(notify: (entries: Entry[]) => void) { this.notify = notify; }
    observe(target: Element) { watching.set(target, this.notify); }
    disconnect() {}
  });
});
afterEach(() => vi.unstubAllGlobals());

const next = (reason: NextLesson["reason"] = "start") => ({ id: "strategy", number: 1, reason, pattern: patterns.find(({ slug }) => slug === "strategy") }) as NextLesson;
const show = (lesson: NextLesson | undefined) => render(
  <MemoryRouter>
    <NavBar next={lesson} />
    <a id="start" href="/">Hero button</a>
    <section id="patterns" />
    <section id="questions" />
  </MemoryRouter>,
);
const see = (id: string, isIntersecting: boolean, top = 0) => act(() => {
  const target = document.getElementById(id) as Element;
  watching.get(target)?.([{ target, isIntersecting, boundingClientRect: { top } }]);
});
const links = () => within(screen.getByRole("navigation", { name: "Main" }));

describe("NavBar", () => {
  it("links to the parts of the page, the practice, and back to the top", () => {
    show(next());
    expect(links().getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["#patterns", "/practice", "#questions", expect.stringContaining("github.com")]);
    expect(within(screen.getByRole("banner")).getByRole("link", { name: "Learn Design Patterns with Java" })).toHaveAttribute("href", "#top");
  });

  it("marks the section that is on the screen, and only that one", () => {
    show(next());
    const current = () => links().getAllByRole("link").filter((link) => link.hasAttribute("aria-current")).map((link) => link.textContent);
    expect(current()).toEqual([]);
    see("patterns", true);
    expect(current()).toEqual(["Patterns"]);
    see("questions", true);
    see("patterns", false);
    expect(current()).toEqual(["Questions"]);
    see("questions", false);
    expect(current()).toEqual([]);
  });

  it("offers the next lesson once the button of the Hero is gone, and hides it again", () => {
    show(next());
    const start = () => screen.queryByRole("link", { name: "Start learning" });
    expect(start()).not.toBeInTheDocument();
    // Below the screen isn't gone.
    see("start", false, 900);
    expect(start()).not.toBeInTheDocument();
    see("start", false, -200);
    expect(start()).toHaveAttribute("href", "/patterns/strategy");
    see("start", true, 200);
    expect(start()).not.toBeInTheDocument();
  });

  it.each([["continue", "Continue learning"], ["next", "Next lesson"]] as const)("has the right words for %s", (reason, name) => {
    show(next(reason));
    see("start", false, -200);
    expect(screen.getByRole("link", { name })).toBeInTheDocument();
  });

  it("offers nothing to somebody who finished all lessons", () => {
    show(undefined);
    see("start", false, -200);
    expect(screen.queryByRole("link", { name: /learning|lesson/i })).not.toBeInTheDocument();
  });
});
