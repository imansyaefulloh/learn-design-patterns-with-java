import { act, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NavBar } from "./NavBar";

type Entry = { target: Element; isIntersecting: boolean };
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

const show = () => render(
  <MemoryRouter>
    <NavBar />
    <section id="patterns" />
    <section id="questions" />
  </MemoryRouter>,
);
const see = (id: string, isIntersecting: boolean) => act(() => {
  const target = document.getElementById(id) as Element;
  watching.get(target)?.([{ target, isIntersecting }]);
});
const links = () => within(screen.getByRole("navigation", { name: "Main" }));

describe("NavBar", () => {
  it("links to the parts of the page, the practice, and back to the top", () => {
    show();
    expect(links().getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual(["#patterns", "/practice", "#questions", expect.stringContaining("github.com")]);
    expect(within(screen.getByRole("banner")).getByRole("link", { name: "Learn Design Patterns with Java" })).toHaveAttribute("href", "#top");
  });

  it("marks the section that is on the screen, and only that one", () => {
    show();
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
});
