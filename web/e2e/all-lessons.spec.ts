import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { patterns } from "../src/features/lesson/patterns.ts";

const titles = JSON.parse(
  readFileSync(new URL("../../content/examples.json", import.meta.url), "utf8"),
) as Record<string, string[]>;

test("the catalog links to all 22 lessons and describes itself", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('#patterns a[href^="/patterns/"]')).toHaveCount(22);
  await expect(page.locator('meta[name="description"]')).toHaveCount(1);
});

for (const { slug, title, summary } of patterns) {
  test(`${title} opens with its own title and description, and is accessible`, async ({ page }) => {
    const problems: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => message.type() === "error" && problems.push(message.text()));

    await page.goto(`/patterns/${slug}`);
    await expect(page.getByRole("tabpanel").getByRole("textbox")).toBeVisible();
    await expect(page).toHaveTitle(new RegExp(`^${title} pattern in Java`));
    const description = page.locator('meta[name="description"]');
    await expect(description).toHaveCount(1);
    await expect(description).toHaveAttribute("content", new RegExp(`^${summary.slice(0, 20)}`));

    const diagram = page.getByRole("region", { name: "Explanation" }).getByRole("img").first();
    await expect(diagram).toBeVisible();

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target.join(" ")) }))).toEqual([]);
    expect(problems).toEqual([]);
  });

  for (const number of [2, 3]) {
    const example = titles[slug]?.[number - 1] ?? "";
    test(`${title}, example ${number} (${example}), opens and is accessible`, async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      page.on("console", (message) => message.type() === "error" && problems.push(message.text()));

      await page.goto(`/patterns/${slug}/${number}`);
      await expect(page.getByRole("tabpanel").getByRole("textbox")).toBeVisible();
      await expect(page).toHaveTitle(new RegExp(`^${title} pattern in Java: ${example}`));
      await expect(page.getByRole("heading", { name: "How the pattern fits" })).toBeVisible();

      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target.join(" ")) }))).toEqual([]);
      expect(problems).toEqual([]);
    });
  }
}
