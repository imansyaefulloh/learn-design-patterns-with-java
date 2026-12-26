import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SideBySide } from "./SideBySide";
import { EDITS, LINES, messyCode, strategyCode, type Line } from "./shippingCode";

const side = (name: string) => within(screen.getByRole("group", { name }));
const code = (name: string) => side(name).getByRole("region").textContent ?? "";
const marked = (name: string) => [...side(name).getByRole("region").querySelectorAll("[data-added]")].map((line) => line.textContent?.trim());
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const text = (lines: Line[]) => lines.map((line) => line.text).join("\n");

/** Scrolls the code into view. */
let appear: () => void;

beforeEach(() => {
  appear = () => {};
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(seen: (entries: { isIntersecting: boolean }[]) => void) {
        appear = () => act(() => seen([{ isIntersecting: true }]));
      }
      observe() {}
      disconnect() {
        appear = () => {};
      }
    },
  );
});

describe("SideBySide", () => {
  it("shows messy and fixed code at the same time, with nothing marked yet", () => {
    render(<SideBySide />);
    expect(code("Messy")).toContain('if (method.equals("express")) return 1200 + 250 * kg;');
    expect(code("With Strategy")).toContain("class Express implements Shipping");
    expect([...marked("Messy"), ...marked("With Strategy")]).toEqual([]);
  });

  it("makes the change by itself once the code is in view: place by place, or at once", async () => {
    render(<SideBySide />);
    appear();
    expect(marked("Messy")).toEqual(['if (method.equals("drone")) return 900 + 400 * kg;']);
    expect(side("Messy").getByText("1 method edited")).toBeVisible();
    expect(marked("With Strategy")).toHaveLength(5);
    expect(marked("With Strategy")[0]).toBe("class Drone implements Shipping {");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();

    expect(await side("Messy").findByText("3 methods edited")).toBeVisible();
    expect(marked("Messy")).toHaveLength(3);
    expect(screen.getByRole("status")).toHaveTextContent(/3 methods edited.*1 class added/i);
  });

  it("has a single button, which undoes the change and makes it again", async () => {
    render(<SideBySide />);
    appear();
    await side("Messy").findByText("3 methods edited");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    await press("Undo");
    expect(document.body).not.toHaveTextContent(/"drone"|class Drone/);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.getByRole("button", { name: "Add it" })).toHaveFocus();
    await press("Add it");
    expect(await side("Messy").findByText("3 methods edited")).toBeVisible();
  });

  it("doesn't start by itself again after somebody used the button", async () => {
    render(<SideBySide />);
    await press("Add it");
    await press("Undo");
    appear();
    expect(marked("Messy")).toEqual([]);
  });

  it("is finished from the start for people who want less motion", async () => {
    vi.spyOn(window, "matchMedia").mockImplementation((query) => Object.assign(new EventTarget(), { matches: query.includes("reduce"), media: query }) as MediaQueryList);
    render(<SideBySide />);
    expect(marked("Messy")).toHaveLength(3);
    await press("Undo");
    await press("Add it");
    expect(marked("Messy")).toHaveLength(3);
  });
});

describe("the shipping code", () => {
  const all = [...Array.from({ length: EDITS + 1 }, (_, edits) => messyCode(edits)), strategyCode(false), strategyCode(true)];

  it("gives every line its own key, and fits into the reserved room", () => {
    for (const lines of all) {
      expect(new Set(lines.map(({ id }) => id)).size).toBe(lines.length);
      expect(lines.length).toBeLessThanOrEqual(LINES);
    }
  });

  it("only marks lines that really are new", () => {
    const before = new Set([...messyCode(0), ...strategyCode(false)].map(({ text }) => text.trim()));
    for (const { added, text } of [...messyCode(EDITS), ...strategyCode(true)]) {
      if (added && text !== "}") expect(before).not.toContain(text.trim());
    }
    // Without the marked lines, everything is as it was.
    expect(text(messyCode(EDITS).filter(({ added }) => !added))).toBe(text(messyCode(0)));
    expect(text(strategyCode(true).filter(({ added }) => !added)).trimEnd()).toBe(text(strategyCode(false)));
  });

  it("edits one method after the other", () => {
    const methods = (edits: number) => text(messyCode(edits)).split("\n\n");
    for (let edits = 0; edits <= EDITS; edits++) {
      expect(methods(edits).filter((method, index) => method !== methods(0)[index])).toHaveLength(edits);
    }
  });

  it("has the same numbers for drones on both sides", () => {
    const numbers = (lines: Line[]) => lines.flatMap(({ added, text }) => (added && /return (.*?);/.exec(text)?.[1]) || []);
    expect(numbers(messyCode(EDITS))).toEqual(numbers(strategyCode(true)));
    expect(numbers(messyCode(EDITS))).toHaveLength(EDITS);
  });
});
