import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { RunResult, RunStatus } from "@/lib/runApi";
import { OutputPane } from "./OutputPane";

const result = (status: RunStatus, extra: Partial<RunResult> = {}): RunResult => ({
  status, stdout: "", stderr: "", exitCode: 0, durationMs: 1234, truncated: false, ...extra,
});
const show = (value: RunResult) =>
  render(<OutputPane state={{ kind: "finished", source: "yours", files: [], result: value }} errors={[]} onOpenError={() => {}} />);

describe("OutputPane", () => {
  it("says how to start before the first run", () => {
    render(<OutputPane state={{ kind: "idle" }} errors={[]} onOpenError={() => {}} />);
    expect(screen.getByText(/run the code to see its output/i)).toBeVisible();
  });

  it("announces that a run has started", () => {
    render(<OutputPane state={{ kind: "running", source: "yours" }} errors={[]} onOpenError={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent(/running your code/i);
  });

  it("shows output and time after a successful run", () => {
    show(result("SUCCESS", { stdout: "standard: $7.49\n" }));
    expect(screen.getByRole("status")).toHaveTextContent(/your code finished in 1\.2 s/i);
    expect(screen.getByText(/standard: \$7\.49/)).toBeVisible();
  });

  it("says so when a program prints nothing", () => {
    show(result("SUCCESS"));
    expect(screen.getByText(/printed nothing/i)).toBeVisible();
  });

  it.each<[RunStatus, RegExp]>([
    ["COMPILE_ERROR", /doesn't compile/i],
    ["RUNTIME_ERROR", /stopped with an error/i],
    ["TIMEOUT", /took too long/i],
    ["MEMORY_LIMIT", /ran out of memory/i],
  ])("explains %s in plain language and keeps the details", (status, message) => {
    show(result(status, { stderr: "Main.java:3: details", exitCode: null }));
    expect(screen.getByRole("status")).toHaveTextContent(message);
    expect(screen.getByText(/Main\.java:3: details/)).toBeVisible();
  });

  it("says when output was cut", () => {
    show(result("SUCCESS", { stdout: "x", truncated: true }));
    expect(screen.getByText(/only the first 64 KB/i)).toBeVisible();
  });

  it("shows why a run could not start", () => {
    render(<OutputPane state={{ kind: "failed", message: "The server is busy." }} errors={[]} onOpenError={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("The server is busy.");
  });

  it("shows program output as text, never as markup", () => {
    show(result("SUCCESS", { stdout: "<img src=x alt=injected>" }));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
