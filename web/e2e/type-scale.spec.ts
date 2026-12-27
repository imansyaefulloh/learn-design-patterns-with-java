import { expect, test } from "@playwright/test";

/** The sizes the home page chooses from, below the Hero. The Hero grows with the screen instead. See "Look" in the spec. */
for (const { width, title, sizes } of [
  { width: 390, title: 36, sizes: [11, 12, 14, 16, 18, 24, 36] },
  { width: 1280, title: 48, sizes: [12, 13, 14, 16, 18, 24, 48] },
]) {
  test(`all sections use the same few font sizes at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "All 22 patterns" })).toBeVisible();
    const texts = await page.locator("main").evaluate((main) => {
      const found: { tag: string; size: number; text: string }[] = [];
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const parent = walker.currentNode.parentElement;
        const text = walker.currentNode.textContent?.trim();
        if (!parent || !text || parent.closest(".hero, svg, .sr-only")) continue;
        found.push({ tag: parent.closest("h2, h3")?.tagName ?? "", size: Math.round(parseFloat(getComputedStyle(parent).fontSize)), text });
      }
      return found;
    });
    expect(texts.length).toBeGreaterThan(100);
    expect(texts.filter(({ size }) => !sizes.includes(size))).toEqual([]);
    expect(texts.filter(({ tag, size }) => tag === "H2" && size !== title)).toEqual([]);
    expect(texts.filter(({ tag, size }) => tag === "H3" && size !== 24)).toEqual([]);
    // Names of patterns, problems and answers are all items.
    for (const item of ["Factory Method", "Users want an undo button", "In this browser, on this device."]) expect(texts.find(({ text }) => text === item)?.size).toBe(18);
  });
}

test("no section is taller than it needs on a 1080p monitor", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 950 });
  await page.goto("/");
  const height = async (name: string | RegExp) => (await page.getByRole("region", { name }).first().boundingBox())?.height;
  // All of the lesson's steps can be seen at once, below the bar.
  expect(await height(/You understand a pattern/)).toBeLessThanOrEqual(950 - 56);
  expect(await height("All 22 patterns")).toBeLessThanOrEqual(1960);
  expect(await height("Ready to fix some code?")).toBeLessThanOrEqual(580);
});
