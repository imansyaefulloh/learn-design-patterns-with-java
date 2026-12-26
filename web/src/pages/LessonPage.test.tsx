import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadLesson, type Lesson } from "@/features/lesson/lessons";
import { sampleLesson } from "@/test/lesson";
import LessonPage from "./LessonPage";

vi.mock("@/features/lesson/CodeEditor", () => ({ CodeEditor: ({ value }: { value: string }) => <textarea readOnly value={value} /> }));
vi.mock("@/features/lesson/lessons", async (original) => ({ ...(await original<object>()), loadLesson: vi.fn() }));

const user = userEvent.setup();
const load = vi.mocked(loadLesson);
const lesson = (id: string): Lesson => ({ ...sampleLesson, id, starter: [{ name: "Main.java", content: `// ${id}` }] });
const example = (name: RegExp) => screen.getByRole("link", { name });

/** Lets each test decide when a lesson has finished loading. */
const pending = new Map<string, { resolve: (lesson: Lesson) => void; reject: (error: Error) => void }>();
const finish = (id: string) => act(async () => pending.get(id)?.resolve(lesson(id)));

async function openFirst() {
  render(
    <MemoryRouter initialEntries={["/patterns/strategy"]}>
      <Routes>
        <Route path="/patterns/:slug/:example?" element={<LessonPage />} />
      </Routes>
    </MemoryRouter>,
  );
  await finish("strategy");
}

beforeEach(() => {
  pending.clear();
  load.mockReset();
  load.mockImplementation((id) => new Promise((resolve, reject) => pending.set(id, { resolve, reject })));
});

describe("LessonPage", () => {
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
    expect(screen.getByText(/couldn't be loaded/i)).toBeVisible();
  });
});
