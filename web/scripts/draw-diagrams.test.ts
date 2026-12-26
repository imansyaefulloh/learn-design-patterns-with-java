// @vitest-environment node
import { describe, expect, it } from "vitest";
import { draw } from "./draw-diagrams.ts";

const lineTo = (kind?: "interface" | "abstract", type: "implements" | "uses" = "implements", fromKind?: "interface") =>
  draw({
    boxes: [
      { id: "general", col: 0, row: 0, title: "General", kind },
      { id: "special", col: 0, row: 1, title: "Special", kind: fromKind },
    ],
    arrows: [{ from: "special", to: "general", type }],
  }).split("\n").find((line) => line.includes("marker-end"));

describe("draw", () => {
  it("draws implementing an interface as a dashed line with a triangle", () => {
    expect(lineTo("interface")).toMatch(/stroke-dasharray.*#implements/);
  });

  it("draws extending a class or an interface as a solid line with a triangle", () => {
    for (const line of [lineTo("abstract"), lineTo(), lineTo("interface", "implements", "interface")]) {
      expect(line).toContain("#implements");
      expect(line).not.toContain("stroke-dasharray");
    }
  });

  it("draws using another class as a solid line with an open arrow", () => {
    expect(lineTo("interface", "uses")).toContain("#uses");
    expect(lineTo("interface", "uses")).not.toContain("stroke-dasharray");
  });
});
