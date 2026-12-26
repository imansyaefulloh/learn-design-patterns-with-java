import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SideBySide } from "./SideBySide";
import { codeOf, ribbonsOf } from "./shippingCode";

const code = (name: string) => within(screen.getByRole("group", { name })).getByRole("region").textContent;
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }));

describe("SideBySide", () => {
  it("shows messy and fixed code at the same time", () => {
    render(<SideBySide />);
    expect(code("Messy")).toContain('if (method.equals("express")) return 1200 + 250 * kg;');
    expect(code("With Strategy")).toContain("class Express implements Shipping");
    expect(document.body).not.toHaveTextContent(/"drone"|class Drone/);
  });

  it("needs three edits on one side, and one new class on the other", async () => {
    render(<SideBySide />);
    const before = code("With Strategy") ?? "";
    await press("Add drone delivery");
    expect(code("Messy")?.match(/"drone"/g)).toHaveLength(3);
    expect(code("With Strategy")?.startsWith(before.trimEnd())).toBe(true);
    expect(code("With Strategy")).toContain("class Drone implements Shipping");
    expect(screen.getByRole("status")).toHaveTextContent(/3 methods edited.*1 class added/i);
  });

  it("can take the change back, and keeps the focus on the button", async () => {
    render(<SideBySide />);
    await press("Add drone delivery");
    await press("Take it back");
    expect(document.body).not.toHaveTextContent(/"drone"|class Drone/);
    expect(screen.getByRole("button", { name: "Add drone delivery" })).toHaveFocus();
  });
});

describe("ribbons", () => {
  it.each([[false, 6], [true, 9]])("connect each rule with the same rule on the other side (drone: %s)", (withDrone, count) => {
    const ribbons = ribbonsOf(withDrone);
    expect(ribbons).toHaveLength(count);
    const [messy, strategy] = [codeOf("messy", withDrone), codeOf("strategy", withDrone)];
    for (const { from, to } of ribbons) {
      const value = /return (.*?);/;
      expect(value.exec(messy[from]?.text ?? "")?.[1]).toBeDefined();
      expect(value.exec(messy[from]?.text ?? "")?.[1]).toBe(value.exec(strategy[to]?.text ?? "")?.[1]);
    }
  });
});
