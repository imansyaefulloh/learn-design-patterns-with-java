import { expect, test, type Page } from "@playwright/test";
import { violations } from "./violations";

test.use({ colorScheme: "dark" });

/** How bright the page is behind its text, from 0 to 255. */
const brightness = (page: Page) =>
  page.evaluate(() => {
    const [red = 0, green = 0, blue = 0] = getComputedStyle(document.body).backgroundColor.match(/\d+/g)?.map(Number) ?? [];
    return (red + green + blue) / 3;
  });

test("follows the device, also when it changes while the page is open", async ({ page }) => {
  await page.goto("/diagrams");
  expect(await brightness(page)).toBeLessThan(50);
  await page.emulateMedia({ colorScheme: "light" });
  expect(await brightness(page)).toBeGreaterThan(230);
});

test("diagrams and the picture of a lesson have dark versions", async ({ page }) => {
  const shown = (name: string | RegExp) => page.getByRole("img", { name }).evaluate((image: HTMLImageElement) => image.currentSrc);
  await page.goto("/patterns/strategy");
  await expect(page.getByRole("img").first()).toBeVisible();
  const diagram = page.getByRole("region", { name: "Explanation" }).getByRole("img");
  const dark = await diagram.evaluate((image: HTMLImageElement) => image.currentSrc);
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(() => diagram.evaluate((image: HTMLImageElement) => image.currentSrc)).not.toBe(dark);

  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.getByRole("img", { name: /^A lesson/ }).scrollIntoViewIfNeeded();
  await expect.poll(() => shown(/^A lesson/)).toContain("dark");
  expect((await page.getByRole("img", { name: /^A lesson/ }).boundingBox())?.width).toBeGreaterThan(700);
});

test("states that only appear after a click are readable", async ({ page }) => {
  const problems = async () => (await violations(page)).map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target.join(" ")) }));
  await page.goto("/practice/25");
  await page.getByRole("button", { name: "Memento" }).click();
  await expect(page.getByRole("region", { name: "That was the last question" })).toBeVisible();
  expect(await problems()).toEqual([]);

  await page.goto("/patterns/strategy/2");
  await page.getByRole("button", { name: "Show a hint" }).click();
  await page.getByRole("tab", { name: "Compare" }).click();
  await page.getByRole("button", { name: "Mark as done" }).click();
  expect(await problems()).toEqual([]);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  expect(await problems()).toEqual([]);

  await page.goto("/");
  await page.getByRole("button", { name: "Add drone delivery" }).click();
  await page.getByRole("region", { name: "Which pattern fits?" }).getByRole("button", { name: "Strategy" }).click();
  await page.getByRole("link", { name: /^Observer/ }).hover();
  expect(await problems()).toEqual([]);
});
