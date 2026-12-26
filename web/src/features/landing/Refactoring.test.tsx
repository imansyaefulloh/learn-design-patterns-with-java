import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Refactoring } from "./Refactoring";

const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));
const code = () => screen.getByRole("group", { name: /code$/ });

describe("Refactoring", () => {
  it("starts with one messy class that knows every way to ship", () => {
    render(<Refactoring />);
    expect(screen.getByRole("button", { name: "Messy" })).toHaveAttribute("aria-pressed", "true");
    expect(code()).toHaveAccessibleName("Messy code");
    expect(code()).toHaveTextContent(/enum Method.*case EXPRESS -> 1200 \+ 250 \* kg.*case EXPRESS -> 1;/);
    expect(document.body).not.toHaveTextContent(/drone\b(?! delivery)/i);
  });

  it("moves the same rules into classes, with nothing lost", async () => {
    render(<Refactoring />);
    await press("With Strategy");
    expect(code()).toHaveAccessibleName("With Strategy code");
    expect(within(code()).getByRole("listitem", { name: "Express" })).toHaveTextContent(/1200 \+ 250 \* kg.*1/);
    expect(within(code()).getAllByRole("listitem")).toHaveLength(2);
  });

  it("needs three edits for drone delivery when messy, and one new class with Strategy", async () => {
    render(<Refactoring />);
    await press("Add drone delivery");
    expect(code().textContent?.match(/DRONE/g)).toHaveLength(3);
    expect(screen.getByRole("status")).toHaveTextContent("3 edits in code that already worked");
    await press("With Strategy");
    expect(within(code()).getAllByRole("listitem")).toHaveLength(3);
    expect(within(code()).getByRole("listitem", { name: "Drone" })).toHaveTextContent("900 + 400 * kg");
    expect(screen.getByRole("status")).toHaveTextContent("1 new class");
  });

  it("can take the change back, and keeps the focus on the button", async () => {
    render(<Refactoring />);
    await press("Add drone delivery");
    await press("Take it back");
    expect(code()).not.toHaveTextContent("DRONE");
    expect(screen.getByRole("button", { name: "Add drone delivery" })).toHaveFocus();
  });
});
