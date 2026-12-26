// Retakes the pictures of a lesson on the home page, light and dark. Needs the development stack:
// node scripts/lesson-picture.mjs
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const browser = await chromium.launch();
for (const [colorScheme, file] of [["light", "lesson.webp"], ["dark", "lesson-dark.webp"]]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, colorScheme });
  await page.goto("http://localhost:5173/patterns/strategy");
  await page.getByRole("tab", { name: "Solution" }).click();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await page.getByText(/finished in/).waitFor({ timeout: 40_000 });
  // Opening the solution also opened a part of the explanation. Show its start.
  await page.getByRole("region", { name: "Explanation" }).evaluate((pane) => pane.scrollTo(0, 0));
  await page.mouse.move(0, 0);
  await page.waitForTimeout(500);
  const png = (await page.screenshot()).toString("base64");
  const webp = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: image.width, height: image.height });
    canvas.getContext("2d").drawImage(image, 0, 0);
    return canvas.toDataURL("image/webp", 0.82).split(",")[1];
  }, png);
  writeFileSync(new URL(`../src/features/landing/${file}`, import.meta.url), Buffer.from(webp, "base64"));
}
await browser.close();
