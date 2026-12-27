import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { problems } from "@/features/landing/problems";
import { findPattern } from "@/features/lesson/patterns";
import { writeProgress } from "@/features/progress/progressStore";
import { CatalogPage } from "./CatalogPage";

vi.mock("@/features/lesson/lessons", () => ({
  examplesOf: (slug: string) =>
    ["strategy", "observer"].includes(slug) ? [slug, `${slug}/2`, `${slug}/3`].map((id) => ({ id, title: id })) : [],
}));

const show = () =>
  render(
    <MemoryRouter>
      <CatalogPage />
    </MemoryRouter>,
  );
const done = { files: null, done: true, version: 1, updatedAt: "" };

const finder = () => screen.getByRole("region", { name: /bothering you/ });
const answers = () => within(finder()).getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);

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

  it("counts every example, on the card and in total", () => {
    writeProgress("strategy", done);
    writeProgress("strategy/3", done);
    writeProgress("observer/2", done);
    show();
    expect(screen.getByRole("link", { name: /^strategy 2 of 3 done/i })).toBeVisible();
    expect(screen.getByRole("link", { name: /^observer 1 of 3 done/i })).toBeVisible();
    expect(screen.getByText("3 of 6 examples done, in 2 of 22 patterns")).toBeVisible();
  });

  it("starts without counting, and says how the patterns can be taken", () => {
    show();
    expect(screen.queryByText(/examples done/)).not.toBeInTheDocument();
    expect(screen.getByText(/take them in any order/i)).toBeVisible();
    expect(screen.getByRole("link", { name: "Creational 5 patterns" })).toHaveAttribute("href", "#creational");
    expect(screen.getByRole("link", { name: /^strategy/i })).not.toHaveAccessibleName(/of 3|done|progress/i);
  });

  it("counts each category once something is done", () => {
    writeProgress("strategy", done);
    writeProgress("observer/2", done);
    show();
    expect(screen.getByRole("link", { name: "Behavioral 2 of 6 done" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Creational 5 patterns" })).toBeVisible();
  });

  it("only links to categories that are on the page", async () => {
    show();
    await userEvent.type(screen.getByRole("searchbox"), "undo");
    expect(screen.getByRole("link", { name: /^Behavioral/ })).toBeVisible();
    expect(screen.queryByRole("link", { name: /^Creational/ })).not.toBeInTheDocument();
  });

  it.each(["observer", "observer/2"])("marks a pattern as in progress when only %s was started", (id) => {
    writeProgress(id, { ...done, files: [{ name: "Main.java", content: "" }], done: false });
    show();
    expect(screen.getByRole("link", { name: /^observer.*in progress/i })).toBeVisible();
    expect(screen.getByRole("link", { name: /continue with observer/i })).toHaveAttribute("href", `/patterns/${id}`);
  });

  it("keeps showing the count when another example is started", () => {
    writeProgress("observer", done);
    writeProgress("observer/2", { ...done, files: [{ name: "Main.java", content: "" }], done: false });
    show();
    expect(screen.getByRole("link", { name: /^observer 1 of 3 done/i })).toBeVisible();
    expect(screen.getByRole("link", { name: "Continue with Observer, example 2" })).toBeVisible();
  });

  it("invites new visitors to start with Strategy", () => {
    show();
    expect(screen.getByRole("link", { name: /start with strategy/i })).toHaveAttribute("href", "/patterns/strategy");
  });

  it("doesn't call it finished while extra examples are left", () => {
    writeProgress("strategy", done);
    writeProgress("observer", done);
    show();
    expect(screen.queryByText(/finished all/i)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Next up: Strategy, example 2" })).toHaveAttribute("href", "/patterns/strategy/2");
  });

  it("congratulates someone who finished everything", () => {
    for (const slug of ["strategy", "observer"]) for (const id of [slug, `${slug}/2`, `${slug}/3`]) writeProgress(id, done);
    show();
    expect(screen.queryByRole("link", { name: /(start|continue) with|next up/i })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: /look back at the patterns/i })).toBeVisible();
    expect(screen.getByText(/finished all of them/i)).toBeVisible();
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

  it("answers the first problem from the start", () => {
    show();
    expect(screen.getByRole("button", { name: problems[0]?.name })).toHaveAttribute("aria-expanded", "true");
    expect(answers()).toEqual(["Strategy", "State"]);
  });

  it("answers the chosen problem right there, and leaves all patterns below", async () => {
    show();
    const problem = screen.getByRole("button", { name: "My constructor takes ten arguments" });
    await userEvent.click(problem);
    await userEvent.click(problem);
    expect(within(finder()).getAllByRole("button", { expanded: true })).toEqual([problem]);
    expect(answers()).toEqual(["Builder"]);
    expect(within(finder()).getByText(/gives every option a name/)).toBeVisible();
    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(22);
  });

  it("links an answer to its lesson, if that is written", async () => {
    show();
    expect(within(finder()).getByRole("link", { name: "Open the Strategy lesson" })).toHaveAttribute("href", "/patterns/strategy");
    expect(within(finder()).queryByRole("link", { name: /State/ })).not.toBeInTheDocument();
  });

  it("only names patterns that exist, at most two for each problem", () => {
    for (const { fits } of problems) {
      expect(fits.length).toBeGreaterThan(0);
      expect(fits.length).toBeLessThanOrEqual(2);
      for (const { slug } of fits) expect(findPattern(slug)).toBeDefined();
    }
  });
});
