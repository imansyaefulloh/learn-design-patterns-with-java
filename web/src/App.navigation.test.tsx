import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadLesson, type Lesson } from "@/features/lesson/lessons";
import { sampleLesson } from "@/test/lesson";
import { App } from "./App";
// The app loads it on demand. Loaded here, the first test doesn't have to wait for it.
import "@/features/lesson/LessonView";

vi.mock("@/features/lesson/CodeEditor", () => ({ CodeEditor: ({ value }: { value: string }) => <textarea readOnly value={value} /> }));
vi.mock("@/features/lesson/lessons", async (original) => ({ ...(await original<object>()), loadLesson: vi.fn() }));

const user = userEvent.setup();
const load = vi.mocked(loadLesson);
const lesson = (id: string): Lesson => ({ ...sampleLesson, id, starter: [{ name: "Main.java", content: `// ${id}` }] });
const example = (name: RegExp) => screen.getByRole("link", { name });

/** Lets each test decide when a lesson has finished loading. */
const pending = new Map<string, { resolve: (lesson: Lesson) => void; reject: (error: Error) => void }>();
const finish = (id: string) => act(async () => pending.get(id)?.resolve(lesson(id)));

function open(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

async function openFirst() {
  open("/patterns/strategy");
  await finish("strategy");
  await screen.findByRole("textbox");
}

beforeEach(() => {
  pending.clear();
  load.mockReset();
  load.mockImplementation((id) => new Promise((resolve, reject) => pending.set(id, { resolve, reject })));
});

describe("moving between pages", () => {
  it("keeps the home page on screen until the lesson is ready", async () => {
    open("/");
    const card = screen.getByRole("link", { name: /^Observer/ });
    await user.click(card);
    expect(card).toBeVisible();
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    await finish("observer");
    expect(await screen.findByRole("textbox")).toHaveValue("// observer");
    expect(card).not.toBeInTheDocument();
  });

  it("starts loading a lesson as soon as the pointer is over its card", async () => {
    open("/");
    await user.hover(screen.getByRole("link", { name: /^Observer/ }));
    expect(load).toHaveBeenLastCalledWith("observer");
  });

  it("opens a lesson again without loading it twice", async () => {
    await openFirst();
    await user.click(screen.getByRole("link", { name: "All patterns" }));
    await user.click(await screen.findByRole("link", { name: /^Strategy/ }));
    expect(await screen.findByRole("textbox")).toHaveValue("// strategy");
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("tries again after a lesson couldn't be loaded", async () => {
    open("/patterns/strategy");
    await act(async () => pending.get("strategy")?.reject(new Error("offline")));
    expect(await screen.findByText(/couldn't be loaded/i)).toBeVisible();
    await user.click(screen.getByRole("link", { name: "All patterns" }));
    await user.click(await screen.findByRole("link", { name: /^Strategy/ }));
    await finish("strategy");
    expect(await screen.findByRole("textbox")).toHaveValue("// strategy");
  });

  it("keeps the open example on screen until the next one is ready", async () => {
    await openFirst();
    await user.click(example(/restaurant ranking/i));
    expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveValue("// strategy");
    await finish("strategy/2");
    expect(screen.getByRole("textbox")).toHaveValue("// strategy/2");
  });

  it("shows only the last choice after quick clicks", async () => {
    await openFirst();
    await user.click(example(/restaurant ranking/i));
    await user.click(example(/splitting the bill/i));
    await finish("strategy/3");
    await finish("strategy/2");
    expect(screen.getByRole("textbox")).toHaveValue("// strategy/3");
  });

  it("starts loading an example as soon as the pointer is over its link", async () => {
    await openFirst();
    await user.hover(example(/restaurant ranking/i));
    expect(load).toHaveBeenLastCalledWith("strategy/2");
  });

  it("keeps keyboard focus on the example that was chosen", async () => {
    await openFirst();
    example(/restaurant ranking/i).focus();
    await user.keyboard("{Enter}");
    await finish("strategy/2");
    expect(example(/restaurant ranking/i)).toHaveFocus();
  });

  it("shows a lesson as done even when the learner moves on at once", async () => {
    await openFirst();
    await user.click(screen.getByRole("button", { name: "Mark as done" }));
    await user.click(screen.getByRole("link", { name: /^example 2/i }));
    await finish("strategy/2");
    expect(example(/done.*shipping prices/i)).toBeVisible();
  });

  it("says so when the next example can't be loaded", async () => {
    await openFirst();
    await user.click(example(/restaurant ranking/i));
    await act(async () => pending.get("strategy/2")?.reject(new Error("offline")));
    expect(await screen.findByText(/couldn't be loaded/i)).toBeVisible();
  });
});
