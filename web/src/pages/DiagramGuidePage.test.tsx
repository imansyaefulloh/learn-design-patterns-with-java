import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "@/App";

beforeEach(async () => {
  render(<MemoryRouter initialEntries={["/diagrams"]}><App /></MemoryRouter>);
  await screen.findByRole("heading", { level: 1, name: "How to read the diagrams" });
});

describe("DiagramGuidePage", () => {
  it.each([
    ["A class", "class Parcel"],
    ["An interface or abstract class", "interface Shape"],
    ["Extends", "extends Report"],
    ["Implements", "implements Shape"],
    ["Uses", "private final Printer printer"],
  ])("explains “%s” with a picture and Java code", (name, code) => {
    const section = screen.getByRole("region", { name });
    expect(within(section).getByRole("img")).toHaveAccessibleName(/\w+/);
    expect(section).toHaveTextContent(code);
  });

  it("reads a whole diagram step by step", () => {
    const section = screen.getByRole("region", { name: "Reading a whole diagram" });
    expect(within(section).getByRole("img")).toBeVisible();
    expect(within(section).getAllByRole("listitem").length).toBeGreaterThan(2);
  });

  it("explains symbols that only appear in other diagrams", () => {
    const table = screen.getByRole("table", { name: /elsewhere/i });
    for (const name of ["Filled diamond", "Empty diamond", "Dashed line with an open arrow", "+ and −", "1 and *"]) {
      expect(within(table).getByRole("rowheader", { name })).toBeVisible();
    }
  });

  it("leads back to the patterns", () => {
    expect(screen.getByRole("link", { name: "All patterns" })).toHaveAttribute("href", "/");
  });
});
