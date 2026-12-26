import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { patterns } from "@/features/lesson/patterns";
import { PatternGlyph } from "./PatternGlyph";

const css = readFileSync("src/index.css", "utf8");

it.each(patterns.map(({ slug }) => slug))("the drawing of %s has moving parts, all with a movement that exists", (slug) => {
  const { container } = render(<PatternGlyph slug={slug} />);
  const parts = [...container.querySelectorAll('[class^="act-"]')];
  expect(parts.length).toBeGreaterThan(0);
  for (const part of parts) expect(css).toContain(`.${part.getAttribute("class") ?? ""} {`);
});
