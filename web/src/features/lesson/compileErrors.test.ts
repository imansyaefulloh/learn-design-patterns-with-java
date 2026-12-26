import { describe, expect, it } from "vitest";
import { findErrors, locate } from "./compileErrors";

// Real messages from javac, including the tab in front of "Foo".
const OUTPUT = `Cat.java:2: error: incompatible types: unexpected return value
    void bark() { return 1; }
                         ^
Main.java:4: error: cannot find symbol
\tFoo f = new Foo();
\t^
  symbol:   class Foo
  location: class Main
Note: Main.java uses unchecked or unsafe operations.
2 errors
`;

describe("findErrors", () => {
  it("reads file, line, column and message", () => {
    expect(findErrors(OUTPUT)[0]).toEqual({
      outputLine: 0, file: "Cat.java", line: 2, column: 25, message: "incompatible types: unexpected return value",
    });
  });

  it("adds the details that say what is missing", () => {
    expect(findErrors(OUTPUT)[1]).toEqual({
      outputLine: 3, file: "Main.java", line: 4, column: 1, message: "cannot find symbol\nsymbol: class Foo\nlocation: class Main",
    });
  });

  it("finds nothing else in the output", () => {
    expect(findErrors(OUTPUT)).toHaveLength(2);
    expect(findErrors("")).toEqual([]);
    expect(findErrors("Main.java:3: warning: [removal] old\nerror: no source files\n")).toEqual([]);
  });

  it("copes with an error that has no code below it, as when the output was cut", () => {
    expect(findErrors("Main.java:7: error: ';' expected")).toEqual([
      { outputLine: 0, file: "Main.java", line: 7, column: 0, message: "';' expected" },
    ]);
  });
});

describe("locate", () => {
  const ran = "a\nb\nwrong\nc\nd";
  const at = (now: string, line = 3) => {
    const error = { outputLine: 0, file: "Main.java", line, column: 0, message: "" };
    return locate([error], [{ name: "Main.java", content: ran }], [{ name: "Main.java", content: now }])[0]?.lineNow;
  };

  it("keeps the line while nothing changed", () => expect(at(ran)).toBe(3));
  it("moves with lines added or removed above", () => {
    expect(at("new\na\nb\nwrong\nc\nd")).toBe(4);
    expect(at("wrong\nc\nd")).toBe(1);
  });
  it("ignores changes below", () => expect(at("a\nb\nwrong\nc")).toBe(3));
  it("survives changes on both sides", () => expect(at("x\nnew\nb\nwrong\nc\ny")).toBe(4));
  it("is gone once the line itself is changed or deleted", () => {
    expect(at("a\nb\nright\nc\nd")).toBeUndefined();
    expect(at("a\nb\nc\nd")).toBeUndefined();
    expect(at("")).toBeUndefined();
  });
  it("doesn't guess between equal lines", () => {
    expect(at("x\nwrong\nwrong\ny")).toBeUndefined();
  });
  it("returns when the change is undone", () => expect(at(ran, 5)).toBe(5));

  it("leaves out files that don't exist anymore", () => {
    const error = { outputLine: 0, file: "Cat.java", line: 1, column: 0, message: "" };
    expect(locate([error], [{ name: "Cat.java", content: "x" }], [])).toEqual([]);
  });
});
