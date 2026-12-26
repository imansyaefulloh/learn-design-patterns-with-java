import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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

  it("marks lessons that were started but not finished", () => {
    writeProgress("observer", { ...done, files: [{ name: "Main.java", content: "" }], done: false });
    show();
    expect(screen.getByRole("link", { name: /^observer.*in progress/i })).toBeVisible();
    expect(screen.getByRole("link", { name: /continue with observer/i })).toHaveAttribute("href", "/patterns/observer");
  });

  it("invites new visitors to start with Strategy", () => {
    show();
    expect(screen.getByRole("link", { name: /start with strategy/i })).toHaveAttribute("href", "/patterns/strategy");
  });

  it("congratulates someone who finished everything", () => {
    writeProgress("strategy", done);
    writeProgress("observer", done);
    show();
    expect(screen.queryByRole("link", { name: /(start|continue) with/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /look back at the patterns/i })).toBeVisible();
  });

  it("finds patterns by name or by what they do", async () => {
    show();
    const search = screen.getByRole("searchbox", { name: /search patterns/i });
    await userEvent.type(search, "  UNDO ");
    expect(screen.getAllByRole("heading", { level: 4 }).map((heading) => heading.textContent)).toEqual(["Command"]);
    expect(screen.queryByRole("region", { name: "Creational" })).not.toBeInTheDocument();
    expect(screen.getByText("1 pattern found")).toBeVisible();
  });

  it("offers a way back when nothing matches", async () => {
    show();
    await userEvent.type(screen.getByRole("searchbox"), "zzz");
    expect(screen.getByText(/no pattern matches/i)).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: /show all/i }));
    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(22);
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });
});
