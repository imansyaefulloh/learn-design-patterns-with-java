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

test("finishing an extra example counts on the pattern's card", async ({ page }) => {
  for (const address of ["/patterns/observer", "/patterns/observer/2"]) {
    await page.goto(address);
    await page.getByRole("button", { name: "Mark as done" }).click();
  }
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: /^Observer 2 of 3 done/ })).toBeVisible();
  await expect(page.getByText("2 of 66 examples done, in 1 of 22 patterns")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id }) => id)).toEqual([]);
});

test("nothing scrolls sideways on a very small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("opening a lesson from the home page and going back never shows an empty page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const card = page.getByRole("link", { name: /^Visitor/ });
  await card.scrollIntoViewIfNeeded();
  const scrolled = await page.evaluate(() => window.scrollY);
  expect(scrolled).toBeGreaterThan(0);

  await page.evaluate(() => {
    const state = window as unknown as { emptyFrames: number };
    state.emptyFrames = 0;
    const check = () => {
      // A lesson only counts as shown once its code is there.
      const lesson = document.querySelector('[aria-label="Explanation"]') && document.querySelector(".cm-line");
      if (!lesson && !document.querySelector("#patterns")) state.emptyFrames++;
      requestAnimationFrame(check);
    };
    check();
  });
  await card.click();
  await expect(page.getByRole("heading", { level: 1, name: "Visitor" })).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  await page.goBack();
  await expect(card).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBeCloseTo(scrolled, -1);
  expect(await page.evaluate(() => (window as unknown as { emptyFrames: number }).emptyFrames)).toBe(0);
});
