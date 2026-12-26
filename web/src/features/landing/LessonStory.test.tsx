import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { LessonStory } from "./LessonStory";
import { linesOf, storyLines } from "./parcelCode";

const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));
const code = () =>
  [...screen.getByRole("region", { name: "ParcelTracker.java" }).querySelectorAll('[data-shown="true"]')].map((line) => line.textContent).join("\n");

// The test browser is narrow, so the steps are buttons. landing.spec.ts tests the version that scrolls.
describe("LessonStory on a narrow screen", () => {
  beforeEach(() => void render(<LessonStory />));

  it("starts with the problem", () => {
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Feel the problem");
    expect(screen.getByRole("button", { name: /Problem/ })).toHaveAttribute("aria-current", "step");
    expect(code()).toContain("email.sendUpdate(status);");
    expect(code()).not.toContain("StatusListener");
  });

  it("turns the messy code into the fixed one", async () => {
    await press(/Fix/);
    expect(code()).toBe(linesOf("fixed").map(({ text }) => text).join("\n"));
    expect(screen.getByRole("button", { name: /Problem/ })).not.toHaveAttribute("aria-current");
  });

  it("shows the output at the end, and what the pattern was good for", async () => {
    await press(/Compare/);
    const output = screen.getByRole("group", { name: "Output" });
    expect(output).toHaveTextContent("Email: your parcel P-17 is delivered");
    expect(output).toHaveTextContent("Support screen: P-17 -> delivered");
    expect(output).toHaveTextContent("tracker.addListener(new Warehouse());");
  });

  it("goes back too", async () => {
    await press(/Compare/);
    await press(/Problem/);
    expect(code()).toBe(linesOf("messy").map(({ text }) => text).join("\n"));
  });
});

describe("the parcel tracker", () => {
  const told = () => within(screen.getByRole("status")).queryAllByRole("listitem").map((item) => item.textContent);

  beforeEach(async () => {
    render(<LessonStory />);
    await press(/Pattern/);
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

describe("the lines of the story", () => {
  it("keep their order in both versions, so they can be read aloud", () => {
    for (const version of ["messy", "fixed"] as const) {
      const places = storyLines.flatMap((line) => line[version] ?? []);
      expect(places).toEqual(places.map((_, index) => index));
    }
  });
});
