import { expect, test } from "@playwright/test";
import { chooseTheme } from "./theme";
import { violations } from "./violations";

for (const path of ["/", "/patterns/strategy", "/practice", "/diagrams"]) {
  for (const [width, theme] of [[375, "light"], [1024, "light"], [1280, "light"], [375, "dark"], [1280, "dark"]] as const) {
    test(`${path} works at ${width} px in ${theme} mode without accessibility problems`, async ({ page }) => {
      await chooseTheme(page, theme);
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      if (path.startsWith("/patterns") && width < 1024) {
        expect((await violations(page)).map(({ id }) => id)).toEqual([]);
        await page.getByRole("button", { name: "Code", exact: true }).click();
      }
      if (path.startsWith("/patterns")) await expect(page.getByRole("tabpanel").getByRole("textbox")).toBeVisible();

      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      const problemsFound = await violations(page);
      expect(problemsFound.map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target.join(" ")) }))).toEqual([]);
    });
  }
}

test("a lesson can be used with only a keyboard", async ({ page }) => {
  await page.goto("/patterns/strategy");
  const editor = page.getByRole("tabpanel").getByRole("textbox");
  await expect(editor).toBeVisible();

  await page.getByRole("tab", { name: "Main.java" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Parcel.java" })).toBeFocused();
  await expect(editor).toContainText("record Parcel");

  await editor.focus();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Tab");
  await expect(editor).not.toBeFocused();

  const separator = page.getByRole("separator", { name: "Resize explanation" });
  const explanation = page.getByRole("region", { name: "Explanation" });
  const before = (await explanation.boundingBox())?.width ?? 0;
  await separator.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(async () => (await explanation.boundingBox())?.width ?? 0).toBeGreaterThan(before);
});
