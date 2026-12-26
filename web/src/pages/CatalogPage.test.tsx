import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { writeProgress } from "@/features/progress/progressStore";
import { CatalogPage } from "./CatalogPage";

vi.mock("@/features/lesson/lessons", () => ({ availableSlugs: new Set(["strategy", "observer"]) }));

const show = () =>
  render(
    <MemoryRouter>
      <CatalogPage />
    </MemoryRouter>,
  );
const done = { files: null, done: true, version: 1, updatedAt: "" };

describe("CatalogPage", () => {
  it("groups all 22 patterns by category", () => {
    show();
    const count = (name: string) => within(screen.getByRole("region", { name })).getAllByRole("listitem").length;
    expect([count("Creational"), count("Structural"), count("Behavioral")]).toEqual([5, 7, 10]);
  });

  it("links written lessons and labels the others as coming soon", () => {
    show();
    expect(screen.getByRole("link", { name: /^strategy/i })).toHaveAttribute("href", "/patterns/strategy");
    expect(screen.queryByRole("link", { name: /^visitor/i })).not.toBeInTheDocument();
    expect(screen.getAllByText("Coming soon")).toHaveLength(20);
  });

  it("shows overall progress and marks finished lessons", () => {
    writeProgress("strategy", done);
    show();
    expect(screen.getByText("1 of 22 done")).toBeVisible();
    expect(screen.getByRole("link", { name: /^strategy.*done/i })).toBeVisible();
    expect(screen.getByRole("link", { name: /^observer/i })).not.toHaveAccessibleName(/done/i);
  });

  it("starts at zero", () => {
    show();
    expect(screen.getByText("0 of 22 done")).toBeVisible();
  });
});
