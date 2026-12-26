import { expect, test, type Page } from "@playwright/test";
import { chooseTheme } from "./theme";
import { violations } from "./violations";

// The device never decides, so it asks for dark everywhere here.
test.use({ colorScheme: "dark" });

/** How bright the page is behind its text, from 0 to 255. */
const brightness = (page: Page) =>
  page.evaluate(() => {
    const [red = 0, green = 0, blue = 0] = getComputedStyle(document.body).backgroundColor.match(/\d+/g)?.map(Number) ?? [];
    return (red + green + blue) / 3;
  });

test("starts light, even when the device is dark", async ({ page }) => {
  await page.goto("/diagrams");
  await expect(page.getByRole("button", { name: "Switch to dark mode" })).toBeVisible();
  expect(await brightness(page)).toBeGreaterThan(230);
  expect(await page.locator('meta[name="color-scheme"]').getAttribute("content")).toBe("light");
});

for (const path of ["/", "/patterns/strategy", "/practice", "/diagrams", "/nothing-here"]) {
  test(`${path} can be switched to dark and back, also on a very small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    await expect.poll(() => brightness(page)).toBeLessThan(50);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect((await violations(page)).map(({ id }) => id)).toEqual([]);
    await page.getByRole("button", { name: "Switch to light mode" }).click();
    await expect.poll(() => brightness(page)).toBeGreaterThan(230);
  });
}

test("the choice is remembered, and there before anything is drawn", async ({ page }) => {
  await page.goto("/diagrams");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect.poll(() => brightness(page)).toBeLessThan(50);
  // Without the app, only the small script in the page's head can set it.
  await page.route("**/src/main.tsx", (route) => route.abort());
  await page.route("**/assets/*.js", (route) => route.abort());
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
  expect(await page.locator('meta[name="color-scheme"]').getAttribute("content")).toBe("dark");
});

test("diagrams have dark versions", async ({ page }) => {
  await page.goto("/patterns/strategy");
  await expect(page.getByRole("img").first()).toBeVisible();
  const diagram = page.getByRole("region", { name: "Explanation" }).getByRole("img");
  const light = await diagram.evaluate((image: HTMLImageElement) => image.currentSrc);
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect.poll(() => diagram.evaluate((image: HTMLImageElement) => image.currentSrc)).not.toBe(light);
});

test("states that only appear after a click are readable", async ({ page }) => {
  await chooseTheme(page, "dark");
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
  await page.getByRole("region", { name: "Messy code" }).scrollIntoViewIfNeeded();
  await expect(page.getByText("3 methods edited", { exact: true })).toBeVisible();
  await page.getByRole("region", { name: "Which pattern fits?" }).getByRole("button", { name: "Strategy" }).click();
  await page.getByRole("link", { name: /^Observer/ }).hover();
  expect(await problems()).toEqual([]);
});
