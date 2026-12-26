import { afterEach, describe, expect, it, vi } from "vitest";
import { RunError, runCode } from "./runApi";

const files = [{ name: "Main.java", content: "" }];
const result = { status: "SUCCESS", stdout: "hi\n", stderr: "", exitCode: 0, durationMs: 900, truncated: false };

function respond(status: number, body: string) {
  const fetchMock = vi.fn(async () => new Response(body, { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("runCode", () => {
  it("sends the files and returns the result", async () => {
    const fetchMock = respond(200, JSON.stringify(result));
    expect(await runCode(files)).toEqual(result);
    expect(fetchMock).toHaveBeenCalledWith("/api/runs", expect.objectContaining({ body: JSON.stringify({ files }) }));
  });

  it.each([
    [429, "{}", /too many times/i],
    [503, "{}", /busy/i],
    [413, "{}", /too large/i],
    [400, '{"detail":"Main.java is missing"}', /Main\.java is missing/],
    [400, "not json", /couldn't be run/i],
    [502, "<html>Bad gateway</html>", /went wrong/i],
    [200, "<html>not json</html>", /went wrong/i],
  ])("explains a %i response with body %s", async (status, body, message) => {
    respond(status, body);
    await expect(runCode(files)).rejects.toThrow(message);
    await expect(runCode(files)).rejects.toBeInstanceOf(RunError);
  });

  it("explains a lost connection", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("Failed to fetch"))));
    await expect(runCode(files)).rejects.toThrow(/can't reach the server/i);
  });
});
