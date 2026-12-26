import { describe, expect, it } from "vitest";
import { compareOutput } from "./compareOutput";

describe("compareOutput", () => {
  it("recognizes equal output", () => {
    expect(compareOutput("a\nb\n", "a\nb\n")).toEqual({ kind: "same" });
    expect(compareOutput("", "")).toEqual({ kind: "same" });
  });

  it("ignores what nobody can see: spaces at the end of a line and empty lines at the end", () => {
    expect(compareOutput("a  \nb", "a\nb\n")).toEqual({ kind: "same" });
    expect(compareOutput("a\r\nb\r\n\n", "a\nb\n")).toEqual({ kind: "same" });
  });

  it("finds the first line that differs", () => {
    expect(compareOutput("a\nx\ny\n", "a\nb\nc\n")).toEqual({ kind: "different", line: 2, yours: "x", solution: "b" });
  });

  it("notices spaces at the start and empty lines in between", () => {
    expect(compareOutput("  a\n", "a\n")).toEqual({ kind: "different", line: 1, yours: "  a", solution: "a" });
    expect(compareOutput("a\n\nb\n", "a\nb\n")).toEqual({ kind: "different", line: 2, yours: "", solution: "b" });
  });

  it("says where one output stops and the other goes on", () => {
    expect(compareOutput("a\n", "a\nb\n")).toEqual({ kind: "different", line: 2, solution: "b" });
    expect(compareOutput("a\nb\n", "a\n")).toEqual({ kind: "different", line: 2, yours: "b" });
    expect(compareOutput("", "a\n")).toEqual({ kind: "different", line: 1, solution: "a" });
  });
});
