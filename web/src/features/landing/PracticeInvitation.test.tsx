import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { PracticeInvitation } from "./PracticeInvitation";

describe("PracticeInvitation", () => {
  beforeEach(() => void render(<MemoryRouter><PracticeInvitation /></MemoryRouter>));

  it("gives nothing away before an answer", () => {
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.getByRole("link", { name: "Start practicing" })).toHaveAttribute("href", "/practice");
  });

  it("explains the answer that fits", async () => {
    await userEvent.click(screen.getByRole("button", { name: "State" }));
    expect(screen.getByRole("button", { name: "State" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Yes, State fits here.");
  });

  it.each(["Command", "Strategy", "No pattern needed"])("explains %s without calling it wrong, and allows another try", async (name) => {
    await userEvent.click(screen.getByRole("button", { name }));
    expect(screen.getByRole("status")).toHaveTextContent("State fits better here.");
    expect(screen.getByRole("status")).not.toHaveTextContent(/wrong|incorrect/i);
    await userEvent.click(screen.getByRole("button", { name: "State" }));
    expect(screen.getByRole("status")).toHaveTextContent("Yes, State fits here.");
  });
});
