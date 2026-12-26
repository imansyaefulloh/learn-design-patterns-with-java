import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the example on the landing page really runs", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "With Strategy" }).click();
  await page.getByRole("button", { name: "Run" }).click();
  await expect(page.getByText("Express: 1700")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open the full lesson" })).toBeVisible();
});

test("the landing page remembers where a learner stopped", async ({ page }) => {
  await page.goto("/patterns/builder");
  await page.getByRole("tabpanel").getByRole("textbox").click();
  await page.keyboard.type("// ");
  // Saving waits for a short pause in typing.
  await expect.poll(() => page.evaluate(() => localStorage.getItem("ldp:v1:builder"))).toContain("// ");

  await page.goto("/");
  await expect(page.getByRole("link", { name: /^Builder.*In progress/ })).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);

  await page.getByRole("link", { name: "Continue with Builder" }).click();
  await expect(page).toHaveURL(/\/patterns\/builder$/);
});

test("nothing scrolls sideways on a very small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
