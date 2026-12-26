import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runCode, RunError, type RunResult } from "@/lib/runApi";
import { sampleLesson } from "@/test/lesson";
import { LessonView } from "./LessonView";

// jsdom can't lay out CodeMirror, so a plain text box stands in for it. Playwright covers the real editor.
vi.mock("./CodeEditor", () => ({
  CodeEditor: ({ value, readOnly, label, onChange, onRun }: {
    value: string; readOnly: boolean; label: string; onChange: (value: string) => void; onRun: () => void;
  }) => (
    <textarea
      aria-label={label}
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
const show = () => render(<MemoryRouter><LessonView lesson={sampleLesson} title="Strategy" /></MemoryRouter>);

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
});
