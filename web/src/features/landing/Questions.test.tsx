import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { Questions } from "./Questions";

const line = (name: RegExp) => screen.getByRole("button", { name });
const chosen = () => document.querySelector(".relation[data-chosen='true']")?.getAttribute("data-kind");

describe("Questions", () => {
  beforeEach(() => void render(<MemoryRouter><Questions /></MemoryRouter>));

  it("shows every answer without opening anything", () => {
    const section = screen.getByRole("region", { name: /questions/i });
    expect(within(section).getAllByRole("term")).toHaveLength(4);
    expect(within(section).getByText("In this browser, on this device.")).toBeVisible();
    expect(within(section).getByText(/we don't store it/i)).toBeVisible();
  });

  it("leads to the diagram guide", () => {
    expect(screen.getByRole("link", { name: /learn to read the diagrams/i })).toHaveAttribute("href", "/diagrams");
  });

  it("shows where a line of code is in the diagram, one at a time", async () => {
    expect(chosen()).toBe("implements");
    expect(line(/^implements/)).toHaveAttribute("aria-pressed", "true");
    for (const kind of ["uses", "extends"]) {
      await userEvent.click(line(new RegExp(`^${kind}`)));
      expect(chosen()).toBe(kind);
      expect(screen.getAllByRole("button", { pressed: true })).toEqual([line(new RegExp(`^${kind}`))]);
    }
    expect(screen.getByRole("status")).toHaveTextContent(/solid line with an empty triangle/i);
  });

  it("keeps a chosen line when it is pressed again", async () => {
    await userEvent.click(line(/^uses/));
    await userEvent.click(line(/^uses/));
    expect(chosen()).toBe("uses");
  });

  it("describes the whole diagram to those who can't see it", () => {
    expect(screen.getByRole("img")).toHaveAccessibleName("Office uses Printer. LaserPrinter implements Printer. ColorPrinter extends LaserPrinter.");
  });
});
