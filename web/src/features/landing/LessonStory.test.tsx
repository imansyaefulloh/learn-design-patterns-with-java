import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { LessonStory } from "./LessonStory";
import { fixed, messy } from "./parcelCode";

const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));
const code = () => [...screen.getByRole("region", { name: "ParcelTracker.java" }).querySelectorAll(".step-line")].map((line) => line.textContent);

describe("LessonStory", () => {
  beforeEach(() => void render(<LessonStory />));

  it("shows all four steps at once, with the problem open", () => {
    expect(screen.getAllByRole("heading", { level: 3 }).map((title) => title.textContent)).toEqual(["Problem", "Pattern", "Fix", "Compare"]);
    expect(screen.getByRole("button", { name: "Problem" })).toHaveAttribute("aria-expanded", "true");
    expect(code()).toEqual(messy.map(({ text }) => text));
  });

  it("has exactly one step open, also when the open one is pressed again", async () => {
    await press("Fix");
    await press("Fix");
    const open = screen.getAllByRole("button", { expanded: true });
    expect(open.map((button) => button.textContent)).toEqual(["Fix"]);
    expect(code()).toEqual(fixed.map(({ text }) => text));
  });

  it("shows at the end that the output is the same, and that the warehouse is one line", async () => {
    await press("Compare");
    expect(screen.getByRole("region", { name: "Main.java" })).toHaveTextContent("tracker.addListener(new Warehouse());");
    const output = within(screen.getByRole("list", { name: "Output" })).getAllByRole("listitem").map((line) => line.textContent);
    expect(output).toEqual(["Email: your parcel P-17 is deliveredsame as before", "Support screen: P-17 -> deliveredsame as before", "Warehouse: P-17 is deliverednew"]);
  });

  it("goes back too", async () => {
    await press("Compare");
    await press("Problem");
    expect(code()).toEqual(messy.map(({ text }) => text));
  });
});

describe("the parcel tracker", () => {
  const told = () => within(screen.getByRole("status")).queryAllByRole("listitem").map((item) => item.textContent);

  beforeEach(async () => {
    render(<LessonStory />);
    await press("Pattern");
  });

  it("tells only those who listen", async () => {
    expect(told()).toEqual([]);
    await press("Deliver the parcel");
    expect(told()).toEqual(["Email: your parcel P-17 is delivered", "Support screen: P-17 -> delivered"]);
  });

  it("tells the warehouse once it listens, and forgets who left", async () => {
    await press(/^Warehouse/);
    await press(/^Email/);
    expect(screen.getByRole("button", { name: /^Warehouse/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^Email/ })).toHaveAttribute("aria-pressed", "false");
    await press("Deliver the parcel");
    expect(told()).toEqual(["Support screen: P-17 -> delivered", "Warehouse: P-17 is delivered"]);
  });

  it("works with nobody listening", async () => {
    await press(/^Email/);
    await press(/^Support screen/);
    await press("Deliver the parcel");
    expect(told()).toEqual([]);
    expect(screen.getByRole("status")).toHaveTextContent(/nobody is listening/i);
  });
});

describe("the code of the steps", () => {
  it("marks exactly the lines that differ", () => {
    const unmarked = (lines: typeof messy) => lines.filter(({ marked }) => !marked).map(({ text }) => text).filter(Boolean);
    expect(unmarked(messy)).toEqual(unmarked(fixed));
  });
});
