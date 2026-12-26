import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runCode, RunError, type RunResult } from "@/lib/runApi";
import { isDone, readProgress, writeProgress } from "@/features/progress/progressStore";
import { sampleLesson } from "@/test/lesson";
import { loadLesson } from "./lessons";
import { LessonView } from "./LessonView";
import { findPattern, patterns, type Pattern } from "./patterns";

const strategy = findPattern("strategy") as Pattern;

// jsdom can't lay out CodeMirror, so a plain text box stands in for it. Playwright covers the real editor.
vi.mock("./CodeEditor", () => ({
  CodeEditor: ({ value, readOnly, label, errors, jump, onJumped, onChange, onRun }: {
    value: string; readOnly: boolean; label: string; errors: { lineNow: number }[]; jump?: { line: number };
    onJumped: () => void; onChange: (value: string) => void; onRun: () => void;
  }) => (
    <textarea
      aria-label={label}
      data-error-lines={errors.map((error) => error.lineNow).join()}
      ref={(box) => {
        if (!box || !jump) return;
        box.dataset.jumpedTo = String(jump.line);
        box.focus();
        onJumped();
      }}
      value={value}
      readOnly={readOnly}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => event.ctrlKey && event.key === "Enter" && onRun()}
    />
  ),
}));
vi.mock("@/lib/runApi", async (original) => ({ ...(await original<object>()), runCode: vi.fn() }));

const success: RunResult = { status: "SUCCESS", stdout: "hi\n", stderr: "", exitCode: 0, durationMs: 900, truncated: false };
const run = vi.mocked(runCode);
const user = userEvent.setup();
const editor = () => screen.getByRole("textbox");
const show = (lesson = sampleLesson) =>
  render(<MemoryRouter><LessonView lesson={lesson} pattern={strategy} /></MemoryRouter>);
const secondExample = { ...sampleLesson, id: "strategy/2", diagramUrl: undefined };

beforeEach(() => run.mockResolvedValue(success));
afterEach(() => run.mockReset());

describe("LessonView", () => {
  it("shows explanation, code and output together", () => {
    show();
    expect(screen.getByRole("heading", { name: "Problem" })).toBeVisible();
    expect(editor()).toHaveValue("// my main");
    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();
    expect(screen.getByRole("region", { name: "Output" })).toBeVisible();
  });

  it("links the diagram to the guide, without leaving the lesson", () => {
    show();
    const link = screen.getByRole("link", { name: /how to read this diagram/i });
    expect(link).toHaveAttribute("href", "/diagrams");
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("introduces the pattern", () => {
    show();
    expect(screen.getByRole("heading", { level: 1, name: "Strategy" })).toBeVisible();
    expect(screen.getByText("Behavioral")).toBeVisible();
    expect(screen.getByText(strategy.summary)).toBeVisible();
  });

  it("jumps to a section and marks it as current", async () => {
    show();
    const task = screen.getByRole("link", { name: "Your task" });
    await user.click(task);
    expect(screen.getByRole("heading", { name: "Your task" })).toHaveFocus();
    expect(task).toHaveAttribute("aria-current", "location");
  });

  it("leads to practice from the top of the page", () => {
    show();
    const links = within(screen.getByRole("navigation", { name: "Main" }));
    expect(links.getByRole("link", { name: "Practice" })).toHaveAttribute("href", "/practice");
  });

  it("switches between reading and code on narrow screens, starting with reading", async () => {
    show();
    const choice = within(screen.getByRole("group", { name: "Show" }));
    expect(choice.getByRole("button", { name: "Read" })).toHaveAttribute("aria-pressed", "true");
    await user.click(choice.getByRole("button", { name: "Code" }));
    expect(choice.getByRole("button", { name: "Code" })).toHaveAttribute("aria-pressed", "true");
    expect(choice.getByRole("button", { name: "Read" })).toHaveAttribute("aria-pressed", "false");
  });

  it("links to the lessons before and after", () => {
    show();
    expect(screen.getByRole("link", { name: "Previous lesson: Proxy" })).toHaveAttribute("href", "/patterns/proxy");
    expect(screen.getByRole("link", { name: "Next lesson: Observer" })).toHaveAttribute("href", "/patterns/observer");
  });

  it("keeps each file's edits when switching files", async () => {
    show();
    await user.type(editor(), " edited");
    await user.click(screen.getByRole("tab", { name: "Order.java" }));
    expect(editor()).toHaveValue("// my order");
    await user.click(screen.getByRole("tab", { name: "Main.java" }));
    expect(editor()).toHaveValue("// my main edited");
  });

  it("runs the edited files and shows the output", async () => {
    show();
    await user.type(editor(), "!");
    await user.click(screen.getByRole("button", { name: "Run" }));
    expect(run).toHaveBeenCalledWith([{ name: "Main.java", content: "// my main!" }, sampleLesson.starter[1]]);
    expect(await screen.findByText("hi")).toBeVisible();
  });

  it("disables Run and ignores the shortcut while a run is in progress", async () => {
    let finish: (value: RunResult) => void = () => {};
    run.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    show();
    await user.click(editor());
    await user.keyboard("{Control>}{Enter}{Enter}{/Control}");
    expect(run).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Running…" })).toBeDisabled();
    await act(async () => finish(success));
    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();
  });

  it("shows why a run failed and lets the learner try again", async () => {
    run.mockRejectedValue(new RunError("The server is busy."));
    show();
    await user.click(screen.getByRole("button", { name: "Run" }));
    expect(await screen.findByText("The server is busy.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();
  });

  describe("comparing the output with the solution's", () => {
    const status = () => screen.getByRole("status");
    async function editAndRun(stdout: string, extra: Partial<RunResult> = {}) {
      run.mockResolvedValue({ ...success, stdout, ...extra });
      show();
      await user.type(editor(), "!");
      await user.click(screen.getByRole("button", { name: "Run" }));
      await waitFor(() => expect(status()).not.toHaveTextContent(/running/i));
    }

    it("says that it matches, and never that the code is correct", async () => {
      await editAndRun("hi\n");
      expect(status()).toHaveTextContent("Your output matches the solution's.");
      expect(screen.getByText(/doesn't show how your code is built/i)).toBeVisible();
      expect(screen.getByRole("region", { name: "Output" })).not.toHaveTextContent(/correct|right|well done|solved/i);
    });

    it("explains a match before anything was changed", async () => {
      show();
      await user.click(screen.getByRole("button", { name: "Run" }));
      expect(await screen.findByText(/the starter already prints this/i)).toBeVisible();
    });

    it("highlights the first line that differs and shows the solution's", async () => {
      await editAndRun("hello\nmore\n");
      expect(status()).toHaveTextContent("Line 1 differs from the solution's output.");
      expect(screen.getByRole("mark")).toHaveTextContent(/^hello$/);
      expect(screen.getByText("hi")).toBeVisible();
      expect(screen.getByText(/fine if you changed/i)).toBeVisible();
    });

    it("says when the output goes on after the solution's has ended", async () => {
      await editAndRun("hi\nextra\n");
      expect(status()).toHaveTextContent("The solution's output ends after line 1. Yours goes on.");
      expect(screen.getByRole("mark")).toHaveTextContent(/^extra$/);
    });

    it("says when lines are missing at the end", async () => {
      run.mockResolvedValue({ ...success, stdout: "hi\n" });
      show({ ...sampleLesson, expectedOutput: "hi\n\nbye\n" });
      await user.click(screen.getByRole("button", { name: "Run" }));
      await waitFor(() => expect(status()).toHaveTextContent("Your output ends after line 1. The solution's goes on."));
      expect(screen.getByText("(an empty line)")).toBeVisible();
      expect(screen.queryByRole("mark")).not.toBeInTheDocument();
    });

    it("compares a program that prints nothing", async () => {
      await editAndRun("");
      expect(status()).toHaveTextContent("The solution prints something.");
      expect(screen.getByText("hi")).toBeVisible();
    });

    it.each<[string, Partial<RunResult>]>([
      ["failed", { status: "RUNTIME_ERROR", stderr: "Exception" }],
      ["was cut", { truncated: true }],
    ])("doesn't compare output that %s", async (_, extra) => {
      await editAndRun("other\n", extra);
      expect(screen.getByRole("region", { name: "Output" })).not.toHaveTextContent(/solution/i);
    });

    it("doesn't compare the solution with itself", async () => {
      show();
      await user.click(screen.getByRole("tab", { name: "Solution" }));
      await user.click(screen.getByRole("button", { name: "Run" }));
      expect(await screen.findByText("hi")).toBeVisible();
      expect(status()).not.toHaveTextContent(/matches|differs/);
    });
  });

  describe("hints", () => {
    const first = () => screen.queryByText("What differs between the rules?");
    const second = () => screen.queryByText("Give each rule a class.");

    it("are closed at first", () => {
      show();
      expect(screen.getByRole("button", { name: "Show a hint" })).toBeVisible();
      expect(first()).not.toBeInTheDocument();
      expect(second()).not.toBeInTheDocument();
    });

    it("open one at a time, and the focus moves to the new one", async () => {
      show();
      await user.click(screen.getByRole("button", { name: "Show a hint" }));
      expect(first()).toBeVisible();
      expect(second()).not.toBeInTheDocument();
      expect(screen.getByRole("group", { name: "Hint 1 of 2" })).toHaveFocus();

      await user.click(screen.getByRole("button", { name: "Show the next hint" }));
      expect(first()).toBeVisible();
      expect(second()).toBeVisible();
      expect(screen.getByRole("group", { name: "Hint 2 of 2" })).toHaveFocus();
      expect(screen.queryByRole("button", { name: /hint/i })).not.toBeInTheDocument();
    });

    it("stay open while the learner edits, runs and marks the lesson as done", async () => {
      show();
      await user.click(screen.getByRole("button", { name: "Show a hint" }));
      await user.type(editor(), "!");
      await user.click(screen.getByRole("button", { name: "Run" }));
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      expect(first()).toBeVisible();
      expect(second()).not.toBeInTheDocument();
    });

    it("don't open the explanation of the solution, and save nothing", async () => {
      show();
      await user.click(screen.getByRole("button", { name: "Show a hint" }));
      expect(screen.getByText("Each rule has its own class.")).not.toBeVisible();
      expect(localStorage.getItem("ldp:v1:strategy")).toBeNull();
    });

    it("sit in the task of a real lesson, before the extra challenge", async () => {
      show(await loadLesson("strategy"));
      const button = screen.getByRole("button", { name: "Show a hint" });
      const follows = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      expect(follows(screen.getByRole("heading", { name: "Your task" }), button)).toBe(true);
      expect(follows(button, screen.getByText("Go further:"))).toBe(true);
    });
  });

  describe("the explanation of the solution", () => {
    const text = () => screen.getByText("Each rule has its own class.");
    const button = () => screen.queryByRole("button", { name: "Show the explanation" });

    it("is closed at first, while its heading and the other sections are visible", () => {
      show();
      expect(text()).not.toBeVisible();
      expect(button()).toBeVisible();
      expect(screen.getByText(/try the task first/i)).toBeVisible();
      expect(screen.getByRole("heading", { name: "What changed" })).toBeVisible();
      expect(screen.getByText("Use it when rules vary.")).toBeVisible();
    });

    it("opens with its button and moves the focus to the heading", async () => {
      show();
      await user.click(screen.getByRole("button", { name: "Show the explanation" }));
      expect(text()).toBeVisible();
      expect(button()).not.toBeInTheDocument();
      expect(screen.getByRole("heading", { name: "What changed" })).toHaveFocus();
    });

    it("opens with its section link, but not with the others", async () => {
      show();
      await user.click(screen.getByRole("link", { name: "When to use it" }));
      expect(text()).not.toBeVisible();
      await user.click(screen.getByRole("link", { name: "What changed" }));
      expect(text()).toBeVisible();
    });

    it("opens with the solution, and stays open afterwards", async () => {
      show();
      await user.click(screen.getByRole("tab", { name: "Solution" }));
      expect(text()).toBeVisible();
      await user.click(screen.getByRole("tab", { name: "Your code" }));
      expect(text()).toBeVisible();
    });

    it("opens when the lesson is marked as done, and stays open if that is undone", async () => {
      show();
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      expect(text()).toBeVisible();
      await user.click(screen.getByRole("button", { name: "Done" }));
      expect(text()).toBeVisible();
    });

    it("is open in a finished lesson", () => {
      writeProgress("strategy", { files: null, done: true, version: 1, updatedAt: "" });
      show();
      expect(text()).toBeVisible();
    });

    it("stays closed while the learner edits and runs", async () => {
      show();
      await user.type(editor(), "!");
      await user.click(screen.getByRole("button", { name: "Run" }));
      expect(await screen.findByText("hi")).toBeVisible();
      expect(text()).not.toBeVisible();
    });

    it("opens when the browser's page search finds it", () => {
      show();
      const closed = text().closest("[hidden]");
      expect(closed).toHaveAttribute("hidden", "until-found");
      act(() => void closed?.dispatchEvent(new Event("beforematch", { bubbles: true })));
      expect(text()).toBeVisible();
    });

    it.each(["strategy", "strategy/2"])("closes exactly that section in the real lesson %s", async (id) => {
      show(await loadLesson(id));
      const closed = document.querySelector("[hidden='until-found']");
      expect(closed?.textContent?.length).toBeGreaterThan(200);
      expect(closed?.querySelector("h2")).toBeNull();
      expect(closed?.closest("section")?.querySelector("h2")).toHaveTextContent("What changed");
      expect(screen.getByRole("heading", { name: "Your task" }).closest("section")).toBe(screen.getByRole("region", { name: "Explanation" }));
    });
  });

  describe("compile errors", () => {
    const errors: RunResult = {
      ...success, status: "COMPILE_ERROR", stdout: "", exitCode: 1,
      stderr: "Order.java:1: error: ';' expected\n// my order\n   ^\nMain.java:1: error: cannot find symbol\n// my main\n^\n2 errors\n",
    };
    const orderError = () => screen.findByRole("button", { name: "Order.java:1: error: ';' expected" });
    beforeEach(() => run.mockResolvedValue(errors));
    async function showAndRun() {
      show();
      await user.click(screen.getByRole("button", { name: "Run" }));
      await orderError();
    }

    it("marks the line and the tab of each file", async () => {
      await showAndRun();
      expect(editor()).toHaveAttribute("data-error-lines", "1");
      expect(screen.getByRole("tab", { name: "Main.java, 1 error" })).toBeVisible();
      expect(screen.getByRole("tab", { name: "Order.java, 1 error" })).toBeVisible();
    });

    it("opens the file at the line when an error is chosen", async () => {
      await showAndRun();
      await user.click(await orderError());
      expect(editor()).toHaveValue("// my order");
      expect(editor()).toHaveAttribute("data-jumped-to", "1");
      expect(editor()).toHaveFocus();
    });

    it("doesn't jump again when the learner comes back to that file", async () => {
      await showAndRun();
      await user.click(await orderError());
      await user.click(screen.getByRole("tab", { name: /Main/ }));
      await user.click(screen.getByRole("tab", { name: /Order/ }));
      expect(editor()).not.toHaveAttribute("data-jumped-to");
    });

    it("removes a mark once its line is edited, and keeps the others", async () => {
      await showAndRun();
      await user.type(editor(), ";");
      expect(editor()).toHaveAttribute("data-error-lines", "");
      expect(screen.getByRole("tab", { name: "Main.java" })).toBeVisible();
      expect(screen.getByRole("tab", { name: "Order.java, 1 error" })).toBeVisible();
    });

    it("doesn't mark the solution, but leads back to the learner's code", async () => {
      await showAndRun();
      await user.click(screen.getByRole("tab", { name: "Solution" }));
      expect(editor()).toHaveAttribute("data-error-lines", "");
      expect(screen.queryByRole("tab", { name: /error/ })).not.toBeInTheDocument();
      await user.click(await orderError());
      expect(editor()).toHaveValue("// my order");
    });

    it("clears everything after a run that works", async () => {
      await showAndRun();
      run.mockResolvedValue(success);
      await user.click(screen.getByRole("button", { name: "Run" }));
      expect(await screen.findByText("hi")).toBeVisible();
      expect(screen.queryByRole("tab", { name: /error/ })).not.toBeInTheDocument();
    });

    it("shows an error in a deleted file as plain text", async () => {
      await showAndRun();
      await user.click(await orderError());
      await user.click(screen.getByRole("button", { name: "Delete Order.java" }));
      await user.click(screen.getByRole("button", { name: "Delete file" }));
      expect(screen.queryByRole("button", { name: /Order\.java:1/ })).not.toBeInTheDocument();
      expect(screen.getByText(/Order\.java:1: error/)).toBeVisible();
    });

    it("doesn't link file names that a running program prints", async () => {
      run.mockResolvedValue({ ...errors, status: "RUNTIME_ERROR" });
      show();
      await user.click(screen.getByRole("button", { name: "Run" }));
      expect(await screen.findByText(/Order\.java:1: error/)).toBeVisible();
      expect(screen.queryByRole("button", { name: /Order\.java:1/ })).not.toBeInTheDocument();
    });
  });

  describe("solution", () => {
    it("is read-only and leaves the learner's code alone", async () => {
      show();
      await user.type(editor(), " edited");
      await user.click(screen.getByRole("tab", { name: "Solution" }));
      expect(editor()).toHaveValue("// solved main");
      expect(editor()).toHaveAttribute("readonly");
      expect(screen.getByRole("tab", { name: "Discount.java" })).toBeVisible();
      expect(screen.queryByRole("button", { name: /add file/i })).not.toBeInTheDocument();
      await user.click(screen.getByRole("tab", { name: "Your code" }));
      expect(editor()).toHaveValue("// my main edited");
    });

    it("runs when showing, and the output says so", async () => {
      show();
      await user.click(screen.getByRole("tab", { name: "Solution" }));
      await user.click(screen.getByRole("button", { name: "Run" }));
      expect(run).toHaveBeenCalledWith(sampleLesson.solution);
      expect(await screen.findByText(/the solution finished/i)).toBeVisible();
    });
  });

  describe("comparing the code with the solution", () => {
    const compare = () => user.click(screen.getByRole("tab", { name: "Compare" }));
    const side = (name: string) => within(screen.getByRole("group", { name }));

    it("shows the learner's current code next to the solution, read-only", async () => {
      show();
      await user.type(editor(), "!");
      await compare();
      expect(side("Your code").getByText("// my main!")).toBeVisible();
      expect(side("Solution").getByText("// solved main")).toBeVisible();
      expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    });

    it("marks differing lines, and says that different isn't wrong", async () => {
      show();
      await compare();
      expect(screen.getByText("// my main").closest("mark")).not.toBeNull();
      expect(screen.getByText(/different isn't wrong/i)).toBeVisible();
      expect(document.body).not.toHaveTextContent(/\bcorrect\b/i);
    });

    it("lists the files of both sides, and says who has them", async () => {
      show();
      await compare();
      const files = within(screen.getByRole("tablist", { name: "Files" }));
      expect(files.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
        "Main.java", "Order.javaonly yours", "Discount.javaonly in the solution",
      ]);
      await user.click(files.getByRole("tab", { name: /Discount/ }));
      expect(side("Your code").getByText("You don't have this file.")).toBeVisible();
      expect(screen.getByText("// solved discount").closest("mark")).toBeNull();
      await user.click(files.getByRole("tab", { name: /Order/ }));
      expect(side("Solution").getByText("The solution doesn't have this file.")).toBeVisible();
    });

    it("says when a file is the same", async () => {
      show({ ...sampleLesson, solution: sampleLesson.starter });
      await compare();
      expect(screen.getByText("This file is the same in both.")).toBeVisible();
      expect(document.querySelector("mark")).toBeNull();
    });

    it("runs the learner's code", async () => {
      show();
      await compare();
      await user.click(screen.getByRole("button", { name: "Run" }));
      expect(run).toHaveBeenCalledWith(sampleLesson.starter);
      expect(await screen.findByText(/your code finished/i)).toBeVisible();
    });

    it("opens the explanation of the solution, and keeps an open hint", async () => {
      show();
      await user.click(screen.getByRole("button", { name: "Show a hint" }));
      await compare();
      await user.click(screen.getByRole("tab", { name: "Your code" }));
      expect(screen.getByText("Each rule has its own class.")).toBeVisible();
      expect(screen.getByText("What differs between the rules?")).toBeVisible();
      expect(editor()).toHaveValue("// my main");
    });

    it("returns to the learner's code after a reset", async () => {
      show();
      await compare();
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await user.click(screen.getByRole("button", { name: "Reset code" }));
      expect(editor()).toHaveValue("// my main");
    });
  });

  describe("files", () => {
    it("adds a file, opens it, and includes it in the next run", async () => {
      show();
      await user.click(screen.getByRole("button", { name: /add file/i }));
      await user.type(screen.getByLabelText(/file name/i), "Coupon{Enter}");
      expect(screen.getByRole("tab", { name: "Coupon.java" })).toHaveAttribute("aria-selected", "true");
      await user.click(screen.getByRole("button", { name: "Run" }));
      expect(run.mock.calls[0]?.[0].map((file) => file.name)).toEqual(["Main.java", "Coupon.java", "Order.java"]);
    });

    it("explains a name that can't be used", async () => {
      show();
      await user.click(screen.getByRole("button", { name: /add file/i }));
      await user.type(screen.getByLabelText(/file name/i), "Order{Enter}");
      expect(screen.getByRole("alert")).toHaveTextContent("Order.java already exists.");
    });

    it("deletes a file only after confirmation, and never offers to delete Main.java", async () => {
      show();
      expect(screen.queryByRole("button", { name: /delete/i })).not.toBeInTheDocument();
      await user.click(screen.getByRole("tab", { name: "Order.java" }));
      await user.click(screen.getByRole("button", { name: "Delete Order.java" }));
      await user.click(screen.getByRole("button", { name: "Cancel" }));
      expect(screen.getByRole("tab", { name: "Order.java" })).toBeVisible();
      await user.click(screen.getByRole("button", { name: "Delete Order.java" }));
      await user.click(screen.getByRole("button", { name: "Delete file" }));
      expect(screen.queryByRole("tab", { name: "Order.java" })).not.toBeInTheDocument();
      expect(editor()).toHaveValue("// my main");
    });
  });

  describe("progress", () => {
    it("restores saved code when the learner comes back", async () => {
      const { unmount } = show();
      await user.type(editor(), " edited");
      unmount();
      show();
      expect(editor()).toHaveValue("// my main edited");
    });

    it("saves within a second of the last edit, without leaving the page", async () => {
      show();
      await user.type(editor(), " edited");
      await waitFor(() => expect(readProgress("strategy")?.files?.[0]?.content).toBe("// my main edited"), { timeout: 1000 });
    });

    it("works without storage and says that progress won't be saved", async () => {
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new DOMException("full", "QuotaExceededError");
      });
      show();
      await user.type(editor(), " edited");
      expect(await screen.findByText(/won't be saved/i)).toBeVisible();
      expect(editor()).toHaveValue("// my main edited");
      vi.restoreAllMocks();
    });

    it("resets the code after confirmation but keeps the done mark", async () => {
      show();
      await user.type(editor(), " edited");
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      await user.click(screen.getByRole("button", { name: "Reset" }));
      await user.click(screen.getByRole("button", { name: "Reset code" }));
      expect(editor()).toHaveValue("// my main");
      expect(screen.getByRole("button", { name: "Done" })).toHaveAttribute("aria-pressed", "true");
    });

    it("can take the done mark back", async () => {
      const { unmount } = show();
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      await user.click(screen.getByRole("button", { name: "Done" }));
      unmount();
      expect(readProgress("strategy")?.done).toBe(false);
    });

    it("keeps old code when the lesson changed, and offers the new version", async () => {
      const old = [{ name: "Main.java", content: "// old" }];
      writeProgress("strategy", { files: old, done: false, version: 7, updatedAt: "" });
      show();
      expect(editor()).toHaveValue("// old");
      expect(screen.getByText(/lesson has been updated/i)).toBeVisible();
      await user.click(screen.getByRole("button", { name: "Keep my code" }));
      expect(screen.queryByText(/lesson has been updated/i)).not.toBeInTheDocument();
      expect(editor()).toHaveValue("// old");
    });

    it("gives the new starter code to someone who never edited the old one", () => {
      writeProgress("strategy", { files: null, done: true, version: 7, updatedAt: "" });
      show();
      expect(editor()).toHaveValue("// my main");
      expect(screen.queryByText(/lesson has been updated/i)).not.toBeInTheDocument();
    });
  });

  it("suggests where to go once the lesson is done", async () => {
    show();
    expect(screen.queryByRole("link", { name: /^continue with/i })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Mark as done" }));
    expect(screen.getByRole("link", { name: /^continue with observer/i })).toHaveAttribute("href", "/patterns/observer");
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("link", { name: /^continue with/i })).not.toBeInTheDocument();
  });

  it("celebrates the last main lesson", async () => {
    for (const { slug } of patterns) writeProgress(slug, { files: null, done: slug !== "strategy", version: 1, updatedAt: "" });
    show();
    await user.click(screen.getByRole("button", { name: "Mark as done" }));
    expect(screen.getByText(/finished the main lesson of every pattern/i)).toBeVisible();
  });

  describe("examples", () => {
    const examples = () => within(screen.getByRole("navigation", { name: "Examples" }));

    it("links to all three and marks the open one", () => {
      show(secondExample);
      expect(examples().getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
        "/patterns/strategy", "/patterns/strategy/2", "/patterns/strategy/3",
      ]);
      expect(examples().getByRole("link", { name: /restaurant ranking/i })).toHaveAttribute("aria-current", "page");
      expect(examples().getByRole("link", { name: /shipping prices/i })).not.toHaveAttribute("aria-current");
    });

    it("saves the code of each example separately", async () => {
      const { unmount } = show();
      await user.type(editor(), " first");
      unmount();
      const second = show(secondExample);
      expect(editor()).toHaveValue("// my main");
      await user.type(editor(), " second");
      second.unmount();
      show();
      expect(editor()).toHaveValue("// my main first");
      expect(readProgress("strategy/2")?.files?.[0]?.content).toBe("// my main second");
    });

    it("shows a finished example at once, and leaves the pattern itself unfinished", async () => {
      show(secondExample);
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      expect(examples().getByRole("link", { name: /done.*restaurant ranking/i })).toBeVisible();
      expect(examples().getAllByRole("link", { name: /done/i })).toHaveLength(1);
      expect(isDone("strategy")).toBe(false);
    });

    it("suggests the next unfinished example, until none is left", async () => {
      writeProgress("strategy/2", { files: null, done: true, version: 1, updatedAt: "" });
      const { unmount } = show();
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      expect(screen.getByRole("link", { name: /^try another example/i })).toHaveAttribute("href", "/patterns/strategy/3");
      unmount();
      writeProgress("strategy/3", { files: null, done: true, version: 1, updatedAt: "" });
      show();
      expect(screen.queryByRole("link", { name: /^try another example/i })).not.toBeInTheDocument();
    });

    it("doesn't claim that everything is finished while this pattern's lesson isn't", async () => {
      for (const { slug } of patterns) writeProgress(slug, { files: null, done: slug !== "strategy", version: 1, updatedAt: "" });
      show(secondExample);
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      expect(screen.queryByText(/finished the main lesson of every pattern/i)).not.toBeInTheDocument();
    });

    it("links only to the sections an extra example has", () => {
      show(secondExample);
      const sections = within(screen.getByRole("navigation", { name: "Lesson sections" }));
      expect(sections.getAllByRole("link").map((link) => link.textContent)).toEqual([
        "Problem", "How it fits", "Your task", "What changed",
      ]);
    });
  });

  describe("counting finished lessons", () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 204 }));
    beforeEach(() => vi.stubGlobal("fetch", fetchMock));
    afterEach(() => {
      vi.unstubAllGlobals();
      fetchMock.mockClear();
    });

    it("counts a lesson once, however often it is marked", async () => {
      const { unmount } = show();
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      await user.click(screen.getByRole("button", { name: "Done" }));
      unmount();
      show();
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      expect(fetchMock).toHaveBeenCalledTimes(1);
      expect(fetchMock).toHaveBeenCalledWith("/api/lessons/strategy/done", expect.objectContaining({ method: "POST" }));
    });

    it("doesn't bother the learner when counting fails", async () => {
      fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
      show();
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      expect(screen.getByRole("button", { name: "Done" })).toBeVisible();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("counts only the pattern's own lesson, not the extra examples", async () => {
      show(secondExample);
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("asks for feedback once the lesson is done", async () => {
      show();
      expect(screen.queryByRole("link", { name: /feedback/i })).not.toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Mark as done" }));
      expect(screen.getByRole("link", { name: /feedback/i })).toHaveAttribute("href", expect.stringContaining("github.com"));
    });
  });
});
