import { expect, test, type Page } from "@playwright/test";
import { chooseTheme } from "./theme";
import { violations } from "./violations";

const background = (page: Page, selector: string) => page.locator(selector).first().evaluate((element) => getComputedStyle(element).backgroundColor);

for (const theme of ["light", "dark"] as const) {
  for (const name of ["Gruvbox", "Monokai", "Dracula"]) {
    test(`${name} is readable in ${theme} mode, also after a run and when comparing`, async ({ page }) => {
      await chooseTheme(page, theme);
      await page.route("**/api/runs", (route) =>
        route.fulfill({ json: { stdout: "", stderr: "Main.java:1: error: incompatible types\n1 error\n", exitCode: 1, durationMs: 900, truncated: false, status: "COMPILE_ERROR" } }),
      );
      await page.goto("/patterns/strategy");
      const editor = page.locator(".cm-editor");
      const before = await background(page, ".cm-editor");
      await expect(editor).toBeVisible();
      await page.getByRole("combobox", { name: "Color scheme of the code" }).selectOption(name);
      await expect.poll(() => background(page, ".cm-editor")).not.toBe(before);
      await page.getByRole("button", { name: "Run", exact: true }).click();
      await expect(page.getByRole("region", { name: "Output" }).getByRole("button")).toBeVisible();
      expect((await violations(page)).map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target.join(" ")) }))).toEqual([]);
      await page.getByRole("tab", { name: "Compare" }).click();
      expect((await violations(page)).map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target.join(" ")) }))).toEqual([]);
    });
  }
}

test("a chosen scheme is remembered, and used for all code", async ({ page }) => {
  await page.goto("/patterns/strategy");
  await page.getByRole("combobox", { name: "Color scheme of the code" }).selectOption("Gruvbox");
  await expect.poll(() => background(page, ".cm-editor")).toBe("rgb(40, 40, 40)");
  await page.reload();
  await expect(page.getByRole("combobox", { name: "Color scheme of the code" })).toHaveValue("gruvbox");
  expect(await background(page, ".cm-editor")).toBe("rgb(40, 40, 40)");
  for (const path of ["/practice", "/diagrams"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await background(page, "main .code-area")).toBe("rgb(40, 40, 40)");
    expect((await violations(page)).map(({ id }) => id)).toEqual([]);
  }
});

test("the switcher fits on a very small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/patterns/strategy");
  await page.getByRole("button", { name: "Code", exact: true }).click();
  const box = await page.getByRole("combobox", { name: "Color scheme of the code" }).boundingBox();
  expect((box?.x ?? 999) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
