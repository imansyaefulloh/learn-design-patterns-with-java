import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "@/App";
import { questions } from "@/features/practice/questions";

const user = userEvent.setup();
const open = async (path = "/practice") => {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
  await screen.findByRole("heading", { level: 1 });
};
const choices = () => within(screen.getByRole("group", { name: "Which pattern fits best?" })).getAllByRole("button");
const choose = (name: string) => user.click(screen.getByRole("button", { name }));

beforeEach(() => window.scrollTo = () => {});

describe("questions", () => {
  it("has 25, each with its code", () => {
    expect(questions).toHaveLength(25);
    for (const { code } of questions) expect(code).toMatch(/class|record|interface/);
  });
});

describe("PracticePage", () => {
  it("shows code, what is about to change, and four choices in alphabetical order", async () => {
    await open();
    expect(screen.getByText("Question 1 of 25")).toBeVisible();
    expect(screen.getByText(/city keeps inventing new ways/)).toBeVisible();
    expect(screen.getByRole("region", { name: "Java code" })).toHaveTextContent("class ParkingMeter");
    expect(choices().map((button) => button.textContent)).toEqual(["Command", "State", "Strategy", "Template Method"]);
    expect(screen.queryByText("Fits best")).not.toBeInTheDocument();
  });

  it("puts \"No pattern needed\" last", async () => {
    await open("/practice/3");
    expect(choices().at(-1)).toHaveTextContent("No pattern needed");
  });

  it("confirms the best choice, explains all four, and links to the lesson", async () => {
    await open();
    await choose("Strategy");
    expect(screen.getByRole("heading", { name: "Yes, Strategy fits best." })).toHaveFocus();
    const answers = screen.getAllByRole("listitem");
    expect(answers).toHaveLength(4);
    expect(answers[0]).toHaveTextContent(/Strategy.*Your choice.*Every branch does the same job/);
    expect(screen.getByRole("link", { name: "Open the Strategy lesson" })).toHaveAttribute("href", "/patterns/strategy");
  });

  it("explains another choice right after the best one, without calling it wrong", async () => {
    await open();
    await choose("Template Method");
    expect(screen.getByRole("heading", { name: "Strategy fits better here." })).toBeVisible();
    const answers = screen.getAllByRole("listitem");
    expect(answers[0]).toHaveTextContent("Fits best");
    expect(answers[1]).toHaveTextContent(/Template Method.*Your choice/);
    expect(document.body).not.toHaveTextContent(/wrong/i);
  });

  it("says so when the choice is reasonable too", async () => {
    await open(`/practice/${questions.findIndex(({ id }) => id === "pet-visits") + 1}`);
    await choose("Strategy");
    expect(screen.getByRole("heading", { name: "Strategy works too. Template Method fits a little better." })).toBeVisible();
    expect(screen.getAllByRole("listitem")[1]).toHaveTextContent("Also reasonable");
  });

  it("handles questions that need no pattern", async () => {
    await open("/practice/3");
    await choose("No pattern needed");
    expect(screen.getByRole("heading", { name: "Yes, no pattern is needed here." })).toBeVisible();
    expect(screen.queryByRole("link", { name: /^Open the/ })).not.toBeInTheDocument();
  });

  it("shows code names in explanations as code", async () => {
    await open("/practice/3");
    await choose("Strategy");
    expect(screen.getByRole("heading", { name: "No pattern is needed here." })).toBeVisible();
    expect(screen.getByText("if", { selector: "li code" })).toBeVisible();
  });

  it("moves on to the next question, and remembers the answer on the way back", async () => {
    await open();
    await choose("State");
    await user.click(screen.getByRole("link", { name: "Next question" }));
    expect(await screen.findByText("Question 2 of 25")).toBeVisible();
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(choices()).toHaveLength(4);
    await user.click(screen.getByRole("link", { name: "Previous question" }));
    expect(await screen.findByRole("heading", { name: "Strategy fits better here." })).toBeVisible();
    expect(localStorage).toHaveLength(0);
  });

  it("ends with a way back to the patterns", async () => {
    await open("/practice/25");
    expect(screen.queryByRole("link", { name: "Next question" })).not.toBeInTheDocument();
    await user.click(choices()[0] as HTMLElement);
    expect(screen.getByText(/that was the last question/i)).toBeVisible();
    expect(screen.getByRole("link", { name: "See all patterns" })).toHaveAttribute("href", "/");
  });

  describe("at the end", () => {
    const answerLast = async (name: string) => {
      await open("/practice/25");
      await choose(name);
      return within(screen.getByRole("region", { name: "That was the last question" }));
    };

    it("lists the lessons that are worth another look, without a score", async () => {
      const end = await answerLast("Memento");
      expect(end.getByRole("link", { name: "Prototype" })).toHaveAttribute("href", "/patterns/prototype");
      expect(end.getByText(/worth another look/i)).toBeVisible();
      expect(document.body).not.toHaveTextContent(/score|wrong|\d+ ?%|points/i);
    });

    it("has nothing to list when every choice fit", async () => {
      const end = await answerLast("Prototype");
      expect(end.queryByText(/worth another look/i)).not.toBeInTheDocument();
    });

    it("leads to the first question that was skipped", async () => {
      const end = await answerLast("Prototype");
      expect(end.getByText(/24 questions are still open/)).toBeVisible();
      expect(end.getByRole("link", { name: "Go to question 1" })).toHaveAttribute("href", "/practice/1");
    });
  });

  it.each(["/practice/0", "/practice/26", "/practice/x"])("shows the help page for %s", async (path) => {
    await open(path);
    expect(screen.getByRole("heading", { name: /page not found/i })).toBeVisible();
  });

  it.each(["/practice", "/diagrams"])("has the same links at the top of %s", async (path) => {
    await open(path);
    const links = within(screen.getByRole("navigation", { name: "Main" }));
    expect(links.getByRole("link", { name: "Practice" })).toHaveAttribute("href", "/practice");
    expect(links.getByRole("link", { name: "Diagrams" })).toHaveAttribute("href", "/diagrams");
    expect(links.getAllByRole("link").filter((link) => link.hasAttribute("aria-current"))).toHaveLength(1);
  });

  it("can be found from the home page and from a finished lesson", async () => {
    await open("/");
    expect(screen.getByRole("link", { name: "Start practicing" })).toHaveAttribute("href", "/practice");
    expect(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Practice" })).toHaveAttribute("href", "/practice");
  });
});
