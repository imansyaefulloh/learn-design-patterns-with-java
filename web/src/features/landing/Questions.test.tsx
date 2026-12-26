import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { Questions } from "./Questions";

it("leads to the diagram guide without opening a question first", () => {
  render(<MemoryRouter><Questions /></MemoryRouter>);
  const link = screen.getByRole("link", { name: /learn to read the diagrams/i });
  expect(link).toBeVisible();
  expect(link).toHaveAttribute("href", "/diagrams");
});
