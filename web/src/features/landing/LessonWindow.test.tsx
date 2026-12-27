import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LessonWindow } from "./LessonWindow";
import { fixTyped, given, messy, output } from "./shippingCode";

let observed: { appear: () => void; disconnect: ReturnType<typeof vi.fn> }[] = [];

beforeEach(() => {
  vi.useFakeTimers();
  observed = [];
  vi.stubGlobal("IntersectionObserver", class {
    disconnect = vi.fn();
    observe = vi.fn();
    constructor(notify: (entries: { isIntersecting: boolean }[]) => void) {
      observed.push({ appear: () => notify([{ isIntersecting: true }]), disconnect: this.disconnect });
    }
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const appear = () => act(() => observed.at(-1)?.appear());
// Every letter sets the timer for the next one, so time goes by in small pieces.
const wait = (ms: number) => {
  for (let passed = 0; passed < ms; passed += 20) act(() => vi.advanceTimersByTime(20));
};
/** Until the output is there. */
const finish = () => {
  for (let passed = 0; passed < 10_000 && screen.getByRole("status").textContent === ""; passed += 20) act(() => vi.advanceTimersByTime(20));
};
const typed = () => screen.getByRole("region", { name: "With Strategy" }).querySelector("[data-typed]")?.textContent ?? "";
const moved = () => [...screen.getByRole("region", { name: "Messy" }).querySelectorAll("[data-moved='true']")].map((line) => line.textContent?.trim());
const moving = messy.filter(({ moves }) => moves).map(({ text }) => text.trim());
const step = () => document.querySelector("[aria-current='step']")?.textContent;

describe("LessonWindow", () => {
  it("starts with the messy code and the classes that are already there", () => {
    render(<LessonWindow />);
    expect(screen.getByRole("region", { name: "Messy" })).toHaveTextContent('if (way.equals("drone"))');
    expect(screen.getByRole("region", { name: "With Strategy" })).toHaveTextContent("class Express implements Shipping");
    expect(typed()).toBe("");
    expect(moved()).toEqual([]);
    expect(step()).toBe("Fix");
  });

  it("doesn't type before it can be seen", () => {
    render(<LessonWindow />);
    wait(10_000);
    expect(typed()).toBe("");
  });

  it("types the fix letter by letter, and crosses out what moved", () => {
    render(<LessonWindow />);
    appear();
    wait(1200);
    expect(fixTyped.startsWith(typed())).toBe(true);
    expect(typed().length).toBeGreaterThan(0);
    expect(typed().length).toBeLessThan(fixTyped.length);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    finish();
    expect(typed()).toBe(fixTyped);
    expect(moved()).toEqual(moving);
  });

  it("shows the output only once the fix is done, and moves on to Compare", () => {
    render(<LessonWindow />);
    const first = output[0] as string;
    expect(screen.getByText(first)).not.toBeVisible();
    appear();
    finish();
    expect(screen.getByText(first)).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("The output matches the solution's.");
    expect(step()).toBe("Compare");
  });

  it("can be played again, also halfway, and keeps the focus", () => {
    render(<LessonWindow />);
    appear();
    finish();
    const again = screen.getByRole("button", { name: "Play again" });
    again.focus();
    fireEvent.click(again);
    expect(typed()).toBe("");
    expect(step()).toBe("Fix");
    wait(1000);
    fireEvent.click(again);
    expect(typed()).toBe("");
    finish();
    expect(typed()).toBe(fixTyped);
    expect(again).toHaveFocus();
  });

  it("is finished from the start for people who want less motion, with nothing to play", () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query) => Object.assign(new EventTarget(), { matches: query.includes("reduce"), media: query }) as MediaQueryList);
    render(<LessonWindow />);
    expect(typed()).toBe(fixTyped);
    expect(moved()).toEqual(moving);
    expect(step()).toBe("Compare");
    expect(screen.queryByRole("button", { name: "Play again" })).not.toBeInTheDocument();
  });

  it("names the steps of a lesson in order, and which are done", () => {
    render(<LessonWindow />);
    expect(within(screen.getByRole("list", { name: "Steps of a lesson" })).getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Problem, done", "Pattern, done", "Fix", "Compare"]);
  });
});

describe("the shipping code", () => {
  it("returns the same for drones on both sides", () => {
    expect(moving).toEqual(messy.flatMap(({ text }, index) => (text.includes('"drone"') ? [text.trim(), messy[index + 1]?.text.trim()] : [])));
    for (const { moves } of messy) if (moves) expect(fixTyped).toContain(moves);
    expect(given).not.toContain("Drone");
  });

  it("prints what the code returns for a parcel of 3 kg, with a price of its own for every way", () => {
    const code = `${given}\n${fixTyped}`;
    for (const line of output) {
      const [, name, cents, days] = /^(\w+): (\d+) cents, days: (\d+)$/.exec(line) ?? [];
      const [, base, perKg, own] = new RegExp(`class ${name} [^]*?return (\\d+) \\+ (\\d+) \\* kg;[^]*?return (\\d+);`).exec(code) ?? [];
      expect(Number(cents)).toBe(Number(base) + Number(perKg) * 3);
      expect(days).toBe(own);
    }
    expect(new Set(output.map((line) => /\d+ cents/.exec(line)?.[0])).size).toBe(3);
  });
});
