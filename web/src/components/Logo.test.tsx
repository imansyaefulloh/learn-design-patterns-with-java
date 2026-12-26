import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { Logo } from "./Logo";

const icon = readFileSync("public/favicon.svg", "utf8");

it("is the same drawing as the browser tab icon", () => {
  const { container } = render(<Logo />);
  const outline = container.querySelector("path")?.getAttribute("d");
  expect(outline).toBeTruthy();
  expect(icon).toContain(`d="${outline}"`);
});

it("stays readable in dark browser tabs", () => {
  expect(icon).toContain("prefers-color-scheme: dark");
});

it("is decoration, because the name is always next to it or the link says where it goes", () => {
  const { container } = render(<Logo />);
  expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
});
