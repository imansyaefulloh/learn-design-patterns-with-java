import { describe, expect, it } from "vitest";
import { checkNewFile } from "./fileRules";

const files = (...names: string[]) => names.map((name) => ({ name, content: "" }));

describe("checkNewFile", () => {
  it.each(["Order", "Order.java", "  Order.java  "])("accepts %j as Order.java", (input) => {
    expect(checkNewFile(input, files("Main.java"))).toEqual({ name: "Order.java" });
  });

  it.each(["", "   ", "order", "My Order", "../Order", "a/Order", "Order.txt", "2Order", "Ordér", "A".repeat(96)])(
    "refuses %j",
    (input) => {
      expect(checkNewFile(input, files("Main.java"))).toHaveProperty("error");
    },
  );

  it("refuses a name that is already used, even with different capitals", () => {
    expect(checkNewFile("Order", files("Main.java", "Order.java"))).toEqual({ error: "Order.java already exists." });
    expect(checkNewFile("MAIN", files("Main.java"))).toEqual({ error: "Main.java already exists." });
  });

  it("allows 20 files but not 21", () => {
    const names = Array.from({ length: 20 }, (_, i) => `File${i}.java`);
    expect(checkNewFile("Order", files(...names.slice(1)))).toEqual({ name: "Order.java" });
    expect(checkNewFile("Order", files(...names))).toHaveProperty("error");
  });
});
