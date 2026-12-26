import { expect, test, type Page } from "@playwright/test";

const editor = (page: Page) => page.getByRole("tabpanel").getByRole("textbox");
const output = (page: Page) => page.getByRole("region", { name: "Output" });

async function replaceCode(page: Page, code: string) {
  await editor(page).click();
  await page.keyboard.press("ControlOrMeta+a");
  // Inserted as one paste, so the editor doesn't add closing brackets of its own.
  await page.evaluate((text) => {
    const data = new DataTransfer();
    data.setData("text/plain", text);
    document.activeElement?.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
  }, code);
}

const main = (body: string) => `public class Main { public static void main(String[] args) { ${body} } }`;

test("a learner opens a lesson, edits, runs, compares, finishes, and finds it all again", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /^Strategy/ }).click();
  await replaceCode(page, main('System.out.println("my own version");'));
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(output(page)).toContainText("Your code finished");
  await expect(output(page)).toContainText("my own version");

  await page.getByRole("tab", { name: "Solution" }).click();
  await expect(editor(page)).toContainText("ShippingMethod");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(output(page)).toContainText("The solution finished");
  await expect(output(page)).toContainText("standard: $7.49");

  await page.getByRole("button", { name: "Mark as done" }).click();
  await page.reload();
  await expect(editor(page)).toContainText("my own version");
  await expect(page.getByRole("button", { name: "Done" })).toBeVisible();
  await page.getByRole("link", { name: "All patterns" }).click();
  await expect(page.getByText("1 of 22 done")).toBeVisible();
});

test("a compile error points to the file and line", async ({ page }) => {
  await page.goto("/patterns/strategy");
  await replaceCode(page, main('int x = "no";'));
  await page.keyboard.press("ControlOrMeta+Enter");
  await expect(output(page)).toContainText("doesn't compile");
  await expect(output(page)).toContainText("Main.java:1: error");
});

test("an endless loop is stopped and explained", async ({ page }) => {
  await page.goto("/patterns/strategy");
  await replaceCode(page, main("while (true) { }"));
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(output(page)).toContainText("took too long");
});

test("explanation, editor, Run and output fit on a 1280 by 800 screen", async ({ page }) => {
  await page.goto("/patterns/strategy");
  await expect(editor(page)).toBeInViewport();
  await expect(page.getByRole("heading", { name: "Problem" })).toBeInViewport();
  await expect(page.getByRole("button", { name: "Run", exact: true })).toBeInViewport();
  await expect(output(page)).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight)).toBe(true);
});

test("section links move through the explanation and show where you are", async ({ page }) => {
  await page.goto("/patterns/strategy");
  const sections = page.getByRole("navigation", { name: "Lesson sections" });
  const heading = page.getByRole("heading", { name: "Your task" });
  await expect(heading).not.toBeInViewport();
  await sections.getByRole("link", { name: "Your task" }).click();
  await expect(heading).toBeInViewport();
  await expect(sections.getByRole("link", { name: "Your task" })).toHaveAttribute("aria-current", "location");

  await page.getByRole("region", { name: "Explanation" }).evaluate((pane) => pane.scrollTo({ top: 0, behavior: "instant" }));
  await expect(sections.getByRole("link", { name: "Problem" })).toHaveAttribute("aria-current", "location");
});

test("a learner switches between examples, and each keeps its own code", async ({ page }) => {
  await page.goto("/patterns/strategy");
  await replaceCode(page, "// first example");
  const examples = page.getByRole("navigation", { name: "Examples" });
  await examples.getByRole("link", { name: /Splitting the bill/ }).click();
  await expect(page).toHaveURL(/\/patterns\/strategy\/3$/);
  await expect(editor(page)).toContainText("bill.print(true)");

  await page.getByRole("tab", { name: "Solution" }).click();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(output(page)).toContainText("Kim pays 33.34");

  await page.goBack();
  await expect(editor(page)).toContainText("// first example");
});

test("switching examples never empties the page and keeps the size of the panes", async ({ page }) => {
  await page.goto("/patterns/strategy");
  await expect(editor(page)).toBeVisible();
  const separator = page.getByRole("separator", { name: "Resize explanation" });
  await separator.focus();
  await page.keyboard.press("ArrowRight");
  const width = async () => (await page.getByRole("region", { name: "Explanation" }).boundingBox())?.width ?? 0;
  const before = await width();

  // Checks every frame while the examples change.
  await page.evaluate(() => {
    const state = window as unknown as { emptyFrames: number };
    state.emptyFrames = 0;
    const check = () => {
      if (!document.querySelector(".cm-line") || !document.querySelector('[aria-label="Explanation"]')) state.emptyFrames++;
      requestAnimationFrame(check);
    };
    check();
  });
  const examples = page.getByRole("navigation", { name: "Examples" });
  for (const name of [/Restaurant ranking/, /Splitting the bill/, /Shipping prices/]) {
    await examples.getByRole("link", { name }).click();
    await expect(examples.getByRole("link", { name })).toHaveAttribute("aria-current", "page");
  }
  expect(await page.evaluate(() => (window as unknown as { emptyFrames: number }).emptyFrames)).toBe(0);
  expect(await width()).toBeCloseTo(before, 0);
});
