import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SideBySide } from "./SideBySide";
import { changes, codeOf, editsFor, LINES, ribbonsOf, type Change } from "./shippingCode";

const side = (name: string) => within(screen.getByRole("group", { name }));
const code = (name: string) => side(name).getByRole("region").textContent ?? "";
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const text = (...args: Parameters<typeof codeOf>) => codeOf(...args).map((line) => line.text).join("\n");
const count = (whole: string, part: string) => whole.split(part).length - 1;

describe("SideBySide", () => {
  it("shows messy and fixed code at the same time", () => {
    render(<SideBySide />);
    expect(code("Messy")).toContain('if (method.equals("express")) return 1200 + 250 * kg;');
    expect(code("With Strategy")).toContain("class Express implements Shipping");
    expect(document.body).not.toHaveTextContent(/"drone"|class Drone/);
  });

  it("adds drone delivery place by place on one side, and at once on the other", async () => {
    render(<SideBySide />);
    await press("Add drone delivery");
    expect(count(code("Messy"), '"drone"')).toBe(1);
    expect(side("Messy").getByText("1 method edited")).toBeVisible();
    expect(code("With Strategy")).toContain("class Drone implements Shipping");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();

    expect(await side("Messy").findByText("3 methods edited")).toBeVisible();
    expect(count(code("Messy"), '"drone"')).toBe(3);
    expect(screen.getByRole("status")).toHaveTextContent(/3 methods edited.*1 class added/i);
  });

  it("removes express from three methods, or as one class", async () => {
    render(<SideBySide />);
    await press("Stop express");
    expect(code("With Strategy")).not.toMatch(/express/i);
    await side("Messy").findByText("3 methods edited");
    expect(code("Messy")).not.toMatch(/express/i);
  });

  it("admits that a pattern doesn't help with a new price", async () => {
    render(<SideBySide />);
    await press("Raise a price");
    expect(code("Messy")).toContain("return 600 + 100 * kg;");
    expect(code("With Strategy")).toContain("return 600 + 100 * kg;");
    expect(screen.getByRole("status")).toHaveTextContent(/1 line edited.*1 line edited too/i);
  });

  it("makes one change at a time, and can take it back", async () => {
    render(<SideBySide />);
    await press("Add drone delivery");
    await press("Stop express");
    expect(screen.getByRole("button", { name: "Add drone delivery" })).toHaveAttribute("aria-pressed", "false");
    expect(document.body).not.toHaveTextContent(/"drone"|class Drone/);
    await press("Stop express");
    expect(code("Messy")).toContain('"express"');
    expect(screen.getByRole("button", { name: "Stop express" })).toHaveFocus();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });
});

describe("the shipping code", () => {
  const all: (Change | undefined)[] = [undefined, ...changes.map(({ id }) => id)];

  it.each(all)("has ribbons between the same rules on both sides (change: %s)", (change) => {
    const [messy, strategy] = [codeOf("messy", change), codeOf("strategy", change)];
    const ribbons = ribbonsOf(change);
    expect(ribbons.length).toBe(messy.filter(({ rule }) => rule).length);
    const value = (line: string | undefined) => /return (.*?);/.exec(line ?? "")?.[1];
    for (const { from, to } of ribbons) {
      expect(value(messy[from]?.text)).toBeDefined();
      expect(value(messy[from]?.text)).toBe(value(strategy[to]?.text));
    }
  });

  it.each(all)("gives every line its own key, and fits into the reserved room (change: %s)", (change) => {
    for (const version of ["messy", "strategy"] as const) {
      const lines = codeOf(version, change);
      expect(new Set(lines.map(({ id }) => id)).size).toBe(lines.length);
      expect(lines.length).toBeLessThanOrEqual(LINES);
    }
  });

  it("only draws ribbons between lines that are there while edits are missing", () => {
    expect(ribbonsOf("drone", 1).filter(({ way }) => way === "drone")).toHaveLength(1);
    expect(ribbonsOf("express", 1).filter(({ way }) => way === "express")).toHaveLength(0);
  });

  it("counts the methods that have to change", () => {
    for (const { id } of changes) {
      const [before, after] = [text("messy").split("\n\n"), text("messy", id).split("\n\n")];
      expect(before.filter((method, index) => method !== after[index])).toHaveLength(editsFor(id));
    }
  });
});
