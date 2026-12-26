import { expect, test } from "@playwright/test";
import { violations } from "./violations";

test("both versions on the landing page really run, and print the same after the change", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add drone delivery" }).click();
  for (const name of ["Messy", "With Strategy"]) {
    const version = page.getByRole("group", { name });
    await version.getByRole("button", { name: `Run ${name}` }).click();
    await expect(version.getByText("standard: 700 cents, days: 5\nexpress: 1700 cents, days: 1\ndrone: 1700 cents, days: 0")).toBeVisible({ timeout: 40_000 });
  }
  expect((await violations(page)).map(({ id }) => id)).toEqual([]);
});

test("a question on the landing page can be answered right there", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Which pattern fits?" });
  await section.getByRole("button", { name: "Strategy" }).click();
  await expect(section.getByText("State fits better here.")).toBeVisible();
  expect((await violations(page)).map(({ id }) => id)).toEqual([]);
});

test("the landing page remembers where a learner stopped", async ({ page }) => {
  await page.goto("/patterns/builder");
  await page.getByRole("tabpanel").getByRole("textbox").click();
  await page.keyboard.type("// ");
  // Saving waits for a short pause in typing.
  await expect.poll(() => page.evaluate(() => localStorage.getItem("ldp:v1:builder"))).toContain("// ");

  await page.goto("/");
  await expect(page.getByRole("link", { name: /^Builder.*In progress/ })).toBeVisible();
  const problemsFound = await violations(page);
  expect(problemsFound.map(({ id }) => id)).toEqual([]);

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
  const problemsFound = await violations(page);
  expect(problemsFound.map(({ id }) => id)).toEqual([]);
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

test("everything on the landing page is fully visible once it was scrolled to", async ({ page }) => {
  await page.goto("/");
  const faint = () => page.locator(".reveal, .grow-in").evaluateAll((all) => all.filter((element) => getComputedStyle(element).opacity !== "1").length);
  expect(await faint()).toBeGreaterThan(0);
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect.poll(faint).toBe(0);
});

test("nothing on the landing page moves when the system asks for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Add drone delivery" }).click();
  expect(await page.evaluate(() => document.getAnimations().filter((animation) => animation instanceof CSSAnimation).length)).toBe(0);
  const visible = await page.locator(".reveal, .grow-in, .arrive").evaluateAll((all) => all.every((element) => getComputedStyle(element).opacity === "1"));
  expect(visible).toBe(true);
});
