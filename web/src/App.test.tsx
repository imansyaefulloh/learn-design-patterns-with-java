import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { App } from "./App";

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("App", () => {
  it("shows the catalog at the root", async () => {
    open("/");
    expect(await screen.findByRole("heading", { level: 1, name: /design patterns/i })).toBeVisible();
  });

  it("shows a helpful page for an unknown address", async () => {
    open("/nope");
    expect(await screen.findByRole("heading", { name: /page not found/i })).toBeVisible();
    expect(screen.getByRole("link", { name: /all patterns/i })).toHaveAttribute("href", "/");
  });

  it("shows the same help for an unknown pattern", async () => {
    open("/patterns/not-a-pattern");
    expect(await screen.findByRole("heading", { name: /page not found/i })).toBeVisible();
  });
});
