import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RunError, runCode } from "@/lib/runApi";
import { HeroDemo } from "./HeroDemo";

vi.mock("@/lib/runApi", async (original) => ({ ...(await original<typeof import("@/lib/runApi")>()), runCode: vi.fn() }));

const show = () =>
  render(
    <MemoryRouter>
      <HeroDemo />
    </MemoryRouter>,
  );
const run = () => userEvent.click(screen.getByRole("button", { name: "Run" }));

describe("HeroDemo", () => {
  beforeEach(() => {
    vi.mocked(runCode).mockReset().mockResolvedValue({
      status: "SUCCESS", stdout: "Express: 1700 cents\n", stderr: "", exitCode: 0, durationMs: 1240, truncated: false,
    });
  });

  it("starts with the messy code and doesn't run anything by itself", () => {
    show();
    expect(screen.getByRole("tab", { name: "Messy" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("else if");
    expect(runCode).not.toHaveBeenCalled();
  });

  it("switches to the improved code, also by keyboard", async () => {
    show();
    await userEvent.click(screen.getByRole("tab", { name: "Messy" }));
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "With Strategy" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("interface Shipping");
    expect(screen.getByRole("tabpanel")).not.toHaveTextContent("else if");
  });

  it("runs the version on screen and shows its real output", async () => {
    show();
    await userEvent.click(screen.getByRole("tab", { name: "With Strategy" }));
    await run();
    expect(vi.mocked(runCode).mock.calls[0]?.[0]).toEqual([
      { name: "Main.java", content: expect.stringContaining("interface Shipping") },
    ]);
    expect(await screen.findByText(/Express: 1700 cents/)).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("Finished in 1.2 s");
  });

  it("explains when the server is busy", async () => {
    vi.mocked(runCode).mockRejectedValue(new RunError("The server is busy."));
    show();
    await run();
    expect(await screen.findByText("The server is busy.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Run" })).toBeEnabled();
  });

  it("doesn't claim success when the run was stopped", async () => {
    vi.mocked(runCode).mockResolvedValue({
      status: "TIMEOUT", stdout: "", stderr: "", exitCode: null, durationMs: 10000, truncated: false,
    });
    show();
    await run();
    expect(await screen.findByText(/didn't finish/i)).toBeVisible();
    expect(screen.queryByText(/Finished in/)).not.toBeInTheDocument();
  });
});
