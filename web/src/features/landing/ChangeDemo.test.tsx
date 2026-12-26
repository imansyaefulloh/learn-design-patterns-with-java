import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RunError, runCode } from "@/lib/runApi";
import { ChangeDemo } from "./ChangeDemo";

vi.mock("@/lib/runApi", async (original) => ({ ...(await original<typeof import("@/lib/runApi")>()), runCode: vi.fn() }));

const messy = () => within(screen.getByRole("group", { name: "Messy" }));
const strategy = () => within(screen.getByRole("group", { name: "With Strategy" }));
const code = (panel: ReturnType<typeof within>) => panel.getByRole("region").textContent;
const addDrone = () => userEvent.click(screen.getByRole("button", { name: "Add drone delivery" }));
const sent = () => vi.mocked(runCode).mock.calls[0]?.[0].map(({ content }) => content).join("\n");

describe("ChangeDemo", () => {
  beforeEach(() => {
    vi.mocked(runCode).mockReset().mockResolvedValue({
      status: "SUCCESS", stdout: "standard: 700 cents\n", stderr: "", exitCode: 0, durationMs: 1240, truncated: false,
    });
  });

  it("shows both versions before the change, and runs nothing by itself", () => {
    render(<ChangeDemo />);
    expect(code(messy())).toContain('method.equals("express")');
    expect(code(strategy())).toContain("class Express implements Shipping");
    expect(document.body).not.toHaveTextContent(/drone"|class Drone/);
    expect(runCode).not.toHaveBeenCalled();
  });

  it("changes two old methods in one version, and only adds a class in the other", async () => {
    render(<ChangeDemo />);
    const before = code(strategy()) ?? "";
    await addDrone();
    expect(code(messy())?.match(/"drone"/g)).toHaveLength(2);
    expect(code(strategy())).toContain("class Drone implements Shipping");
    expect(code(strategy())?.startsWith(before.trimEnd())).toBe(true);
    expect(screen.getByRole("status", { name: "Effect of the change" })).toHaveTextContent(/2 methods.*1 new class/);
  });

  it("can take the change back", async () => {
    render(<ChangeDemo />);
    await addDrone();
    await userEvent.click(screen.getByRole("button", { name: "Take it back" }));
    expect(document.body).not.toHaveTextContent(/drone"|class Drone/);
    expect(screen.getByRole("button", { name: "Add drone delivery" })).toHaveFocus();
  });

  it("runs the version and the change that are on screen", async () => {
    render(<ChangeDemo />);
    await addDrone();
    await userEvent.click(strategy().getByRole("button", { name: /^Run/ }));
    expect(sent()).toContain("class Drone");
    expect(sent()).toContain("new Drone()");
    expect(await strategy().findByText(/standard: 700 cents/)).toBeVisible();
    expect(strategy().getByText("Finished in 1.2 s")).toBeVisible();
    expect(messy().queryByText(/700 cents/)).not.toBeInTheDocument();
  });

  it("clears an output that no longer belongs to the code", async () => {
    render(<ChangeDemo />);
    await userEvent.click(messy().getByRole("button", { name: /^Run/ }));
    await messy().findByText(/700 cents/);
    await addDrone();
    expect(messy().queryByText(/700 cents/)).not.toBeInTheDocument();
  });

  it("explains when the server is busy", async () => {
    vi.mocked(runCode).mockRejectedValue(new RunError("The server is busy."));
    render(<ChangeDemo />);
    await userEvent.click(messy().getByRole("button", { name: /^Run/ }));
    expect(await messy().findByText("The server is busy.")).toBeVisible();
    expect(messy().getByRole("button", { name: /^Run/ })).toBeEnabled();
  });

  it("doesn't claim success when the run was stopped", async () => {
    vi.mocked(runCode).mockResolvedValue({
      status: "TIMEOUT", stdout: "", stderr: "", exitCode: null, durationMs: 10000, truncated: false,
    });
    render(<ChangeDemo />);
    await userEvent.click(messy().getByRole("button", { name: /^Run/ }));
    expect(await messy().findByText(/didn't finish/i)).toBeVisible();
    expect(screen.queryByText(/Finished in/)).not.toBeInTheDocument();
  });
});
