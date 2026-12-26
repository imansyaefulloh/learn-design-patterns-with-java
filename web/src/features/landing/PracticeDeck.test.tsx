import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { questions } from "@/features/practice/questions";
import { cards } from "./cards";
import { PracticeDeck } from "./PracticeDeck";

const press = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));

describe("PracticeDeck", () => {
  beforeEach(() => void render(<MemoryRouter><PracticeDeck /></MemoryRouter>));

  it("gives nothing away before an answer", () => {
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.queryByRole("button", { name: "Next card" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Start practicing" })).toHaveAttribute("href", "/practice");
  });

  it("explains the answer that fits", async () => {
    await press("State");
    expect(screen.getByRole("button", { name: "State" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Yes, State fits here.");
  });

  it.each(["Command", "Strategy", "No pattern needed"])("explains %s without calling it wrong, and allows another try", async (name) => {
    await press(name);
    expect(screen.getByRole("status")).toHaveTextContent("State fits better here.");
    expect(screen.getByRole("status")).not.toHaveTextContent(/wrong|incorrect/i);
    await press("State");
    expect(screen.getByRole("status")).toHaveTextContent("Yes, State fits here.");
  });

  it("goes through all cards, and leads to the other questions", async () => {
    await press("State");
    await press("Next card");
    expect(screen.getByRole("group", { name: "Card 2 of 3" })).toHaveFocus();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await press("No pattern needed");
    expect(screen.getByRole("status")).toHaveTextContent("Yes, this code is fine as it is.");
    await press("Next card");
    await press("Decorator");
    await press("Finish");
    expect(screen.getByRole("group", { name: "All cards done" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "Try the other 22" })).toHaveAttribute("href", "/practice");
    await press("Start over");
    expect(screen.getByRole("group", { name: "Card 1 of 3" })).toHaveFocus();
  });
});

it("asks about the same code as the practice page, and agrees with its answers", () => {
  expect(cards).toHaveLength(3);
  for (const { id, answer, choices } of cards) {
    const question = questions.find((candidate) => candidate.id === id);
    expect(question?.answer).toBe(answer);
    expect(Object.keys(choices).toSorted()).toEqual(question?.choices.map(({ pattern }) => pattern).toSorted());
  }
  expect(questions).toHaveLength(25);
});
