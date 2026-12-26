import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { JavaCode } from "./JavaCode";

describe("JavaCode", () => {
  it("shows the code unchanged", () => {
    const code = 'int a = 12; // if "x"\nString s = "return 1"; <b> && Foo';
    const { container } = render(<JavaCode code={code} />);
    expect(container.textContent).toBe(code);
  });

  it("doesn't color words inside text", () => {
    const { container } = render(<JavaCode code={'String s = "return 1";'} />);
    expect([...container.querySelectorAll("span")].map((span) => span.textContent)).toEqual(["String", '"return 1"']);
  });

  it("colors the keywords that lessons use", () => {
    const { container } = render(<JavaCode code="case for return switch" />);
    expect(container.querySelectorAll("span")).toHaveLength(4);
  });
});
