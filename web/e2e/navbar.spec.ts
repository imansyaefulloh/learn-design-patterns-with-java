import { expect, test, type Locator, type Page } from "@playwright/test";
import { chooseTheme } from "./theme";
import { violations } from "./violations";

const bar = (page: Page) => page.getByRole("banner");
const scrollTo = (page: Page, top: number) => page.evaluate((to) => window.scrollTo({ top: to, behavior: "instant" }), top);
const problems = async (page: Page) => (await violations(page)).map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target.join(" ")) }));
/** Whether the middle of an element can really be seen and pressed, and isn't under something else. */
const uncovered = (locator: Locator) => locator.evaluate((element) => {
  const { x, y, width, height } = element.getBoundingClientRect();
  const top = document.elementFromPoint(x + width / 2, y + height / 2);
  return top !== null && (element.contains(top) || top.contains(element));
});

for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1920, 950]] as const) {
  for (const theme of ["light", "dark"] as const) {
    test(`the navbar stays at the top at ${width} px in ${theme} mode`, async ({ page }) => {
      await chooseTheme(page, theme);
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const place = () => page.locator("#patterns").evaluate((element) => (element as HTMLElement).offsetTop);
      const before = await place();
      for (const part of [0.3, 0.6, 1]) {
        await scrollTo(page, part * (await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)));
        const link = bar(page).getByRole("link", { name: "Practice" });
        await expect.poll(async () => (await link.boundingBox())?.y ?? -1).toBeGreaterThanOrEqual(0);
        expect((await link.boundingBox())?.y).toBeLessThan(60);
        expect(await uncovered(link)).toBe(true);
        await expect.poll(() => problems(page)).toEqual([]);
      }
      // It gets slimmer, but the page below it doesn't move.
      expect(await place()).toBe(before);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }
}

test("the navbar blends into the Hero, and becomes a slim bar while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const look = () => bar(page).locator(".navbar-bar").evaluate((element) => ({ height: (element as HTMLElement).offsetHeight, clear: getComputedStyle(element).backgroundColor === "rgba(0, 0, 0, 0)" }));
  expect(await look()).toEqual({ height: 76, clear: true });
  await scrollTo(page, 600);
  await expect.poll(look).toEqual({ height: 56, clear: false });
  await scrollTo(page, 0);
  await expect.poll(look).toEqual({ height: 76, clear: true });
});

for (const [name, title] of [["Patterns", "All 22 patterns"], ["Questions", "Questions before you start"]] as const) {
  for (const width of [390, 1280]) {
    test(`${name} in the navbar leads to its title at ${width} px, not under the bar`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      await scrollTo(page, 500);
      const link = bar(page).getByRole("link", { name, exact: true });
      await link.click();
      const heading = page.getByRole("heading", { name: title });
      await expect(heading).toBeInViewport({ ratio: 1 });
      await expect.poll(async () => (await heading.boundingBox())?.y ?? 0).toBeGreaterThan(56);
      await expect(link).toHaveAttribute("aria-current", "true");
      expect(await uncovered(heading)).toBe(true);
    });
  }
}

test("a step of the lesson isn't opened under the bar", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const steps = page.locator(".steps");
  await steps.evaluate((element) => {
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY + 300, behavior: "instant" });
    element.querySelectorAll<HTMLElement>("h3 button")[1]?.click();
  });
  const title = page.getByRole("button", { name: "Pattern", exact: true });
  await expect(title).toHaveAttribute("aria-expanded", "true");
  await expect.poll(() => steps.locator(".step").evaluateAll((all) => all.flatMap((step) => step.getAnimations()).length)).toBe(0);
  await expect.poll(async () => (await title.boundingBox())?.y ?? 0).toBeGreaterThan(56);
  expect(await uncovered(title)).toBe(true);
});

test("nothing is added to the bar while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const content = () => bar(page).locator("a:visible, button:visible").allTextContents();
  const before = await content();
  expect(before).toHaveLength(6);
  await scrollTo(page, 900);
  await expect(bar(page)).toHaveAttribute("data-scrolled", "true");
  await page.waitForTimeout(500);
  expect(await content()).toEqual(before);
});

for (const [width, height] of [[390, 844], [1024, 768], [1280, 800], [1920, 950], [2560, 1300]] as const) {
  test(`the links stay under the mouse when the bar changes at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const links = page.getByRole("navigation", { name: "Main" }).getByRole("link");
    const places = () => links.evaluateAll((all) => all.map((link) => Math.round(link.getBoundingClientRect().x)));
    const before = await places();
    const box = (await links.first().boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await page.mouse.click(x, y);
    await expect(links.first()).toHaveAttribute("aria-current", "true");
    // Once the bar stopped changing.
    await expect.poll(() => bar(page).evaluate((element) => element.getAnimations({ subtree: true }).length)).toBe(0);
    expect(await places()).toEqual(before);
    expect(await links.first().evaluate((link, at) => link.contains(document.elementFromPoint(at[0] as number, at[1] as number)), [x, y])).toBe(true);
  });
}

for (const [width, height] of [[390, 844], [1280, 800], [1440, 900], [1920, 950], [2560, 1300]] as const) {
  test(`the navbar and all sections have the same edges at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const left = (await bar(page).locator("svg").first().boundingBox())?.x;
    for (const name of [/You understand a pattern/, /What's bothering you/, "All 22 patterns", "Which pattern fits?", /Questions/]) {
      expect((await page.getByRole("heading", { level: 2, name }).boundingBox())?.x).toBe(left);
    }
  });
}

test("the logo leads back to the top, also with the keyboard", async ({ page }) => {
  await page.goto("/");
  await scrollTo(page, 2000);
  await bar(page).getByRole("link", { name: "Learn Design Patterns with Java" }).focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  // It's no place of its own, so the address and the way back stay the same.
  expect(new URL(page.url()).hash).toBe("");
});

for (const path of ["/practice", "/diagrams"]) {
  test(`the header of ${path} stays at the top too`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 500 });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await scrollTo(page, 300);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(50);
    expect((await bar(page).boundingBox())?.y).toBe(0);
    expect(await uncovered(bar(page).getByRole("link", { name: "Practice" }))).toBe(true);
    expect(await problems(page)).toEqual([]);
  });
}
