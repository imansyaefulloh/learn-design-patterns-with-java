import { describe, expect, it } from "vitest";
import { compareCode, compareFiles } from "./compareCode";

/** Draws the rows as "yours | solution", with ~ in front of a marked line. */
const draw = (yours: string, solution: string) =>
  compareCode(yours, solution).map((row) =>
    [row.yours, row.solution].map((line) => (line ? `${line.differs ? "~" : ""}${line.text}` : "-")).join(" | "),
  );

describe("compareCode", () => {
  it("marks nothing in equal code", () => {
    expect(draw("a\nb\n", "a\nb\n")).toEqual(["a | a", "b | b"]);
  });

  it("puts changed lines next to each other and marks both", () => {
    expect(draw("a\nmine\nz", "a\ntheirs\nz")).toEqual(["a | a", "~mine | ~theirs", "z | z"]);
  });

  it("leaves a gap where only one side has a line, so the rest stays aligned", () => {
    expect(draw("a\nz", "a\nnew\nz")).toEqual(["a | a", "- | ~new", "z | z"]);
    expect(draw("a\nold\nz", "a\nz")).toEqual(["a | a", "~old | -", "z | z"]);
  });

  it("numbers the lines of each side on their own", () => {
    const last = compareCode("a\nz", "a\nnew\nz").at(-1);
    expect([last?.yours?.number, last?.solution?.number]).toEqual([2, 3]);
  });

  it("ignores indentation, trailing spaces, Windows line ends and empty lines at the end", () => {
    expect(draw("  a \r\n\tb\r\n\r\n\r\n", "a\n    b").every((row) => !row.includes("~"))).toBe(true);
  });

  it("never marks an empty line", () => {
    expect(draw("a\n\nz", "a\nz")).toEqual(["a | a", " | -", "z | z"]);
  });

  it("aligns by meaningful lines, not by brackets", () => {
    expect(draw("}\n}\nint total = 0;", "int total = 0;\n}\n}").some((row) => row === "int total = 0; | int total = 0;")).toBe(true);
  });

  it("handles an empty side", () => {
    expect(draw("", "a")).toEqual(["- | ~a"]);
    expect(draw("", "")).toEqual([]);
  });

  it("stays fast with the largest code a learner can save", () => {
    const start = performance.now();
    compareCode("x\n".repeat(32_000), "int a;\n".repeat(150));
    expect(performance.now() - start).toBeLessThan(1500);
  });
});

describe("compareFiles", () => {
  const file = (name: string, content = "") => ({ name, content });

  it("lists the learner's files first, then those only the solution has", () => {
    const pairs = compareFiles([file("Main.java", "1"), file("Mine.java")], [file("Channel.java"), file("Main.java", "2")]);
    expect(pairs).toEqual([
      { name: "Main.java", yours: "1", solution: "2" },
      { name: "Mine.java", yours: "", solution: undefined },
      { name: "Channel.java", yours: undefined, solution: "" },
    ]);
  });
});
