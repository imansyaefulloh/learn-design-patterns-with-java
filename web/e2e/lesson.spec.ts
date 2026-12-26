import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { violations } from "./violations";

const editor = (page: Page) => page.getByRole("tabpanel").getByRole("textbox");
/** Phones show the text first. */
const showCode = (page: Page) => page.getByRole("button", { name: "Code", exact: true }).click();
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

/** For tests about how a result is shown. Real runs are limited to a few per minute, also for tests. */
async function answerRunsWith(page: Page, result: { status: string; stdout?: string; stderr?: string }) {
  await page.route("**/api/runs", (route) =>
    route.fulfill({ json: { stdout: "", stderr: "", exitCode: 0, durationMs: 900, truncated: false, ...result } }),
  );
}

const main = (body: string) => `public class Main { public static void main(String[] args) { ${body} } }`;

test("a learner opens a lesson, edits, runs, compares, finishes, and finds it all again", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /^Strategy/ }).click();
  await replaceCode(page, main('System.out.println("my own version");'));
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(output(page)).toContainText("Your code finished");
  await expect(output(page)).toContainText("my own version");
  await expect(output(page)).toContainText("Line 1 differs from the solution's output.");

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
  await expect(page.getByText("1 of 66 examples done, in 1 of 22 patterns")).toBeVisible();
});

test("a compile error is marked in the editor, and its message leads there", async ({ page }) => {
  await page.goto("/patterns/strategy");
  await replaceCode(page, 'public class Main {\n    public static void main(String[] args) {\n        int x = "no";\n        new Missing();\n    }\n}');
  await page.getByRole("button", { name: "Add file" }).click();
  await page.keyboard.type("Extra");
  await page.keyboard.press("Enter");
  await expect(editor(page)).toContainText("class Extra");
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(output(page)).toContainText("doesn't compile");

  // From another file, with the keyboard.
  await expect(page.getByRole("tab", { name: "Main.java, 2 errors" })).toBeVisible();
  await expect(page.locator(".cm-lintRange-error")).toHaveCount(0);
  await output(page).getByRole("button", { name: /^Main\.java:3: error/ }).press("Enter");
  await expect(editor(page)).toBeFocused();
  await expect(page.locator(".cm-activeLine")).toContainText('int x = "no";');
  await expect(page.locator(".cm-lintRange-error")).toHaveText(['int x = "no";', "new Missing();"]);

  // The cursor is on the wrong value. Replacing it removes only that mark.
  await page.keyboard.press("Shift+End");
  await page.keyboard.type("1;");
  await expect(page.locator(".cm-lintRange-error")).toHaveText(["new Missing();"]);
  await page.locator(".cm-lintRange-error").hover();
  await expect(page.getByRole("tooltip").or(page.locator(".cm-tooltip-lint"))).toContainText("symbol: class Missing");
});

test("on a phone, choosing an error scrolls up to the line", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await answerRunsWith(page, { status: "COMPILE_ERROR", stderr: "Main.java:1: error: incompatible types\n1 error\n" });
  await page.goto("/patterns/strategy");
  await showCode(page);
  await replaceCode(page, main('int x = "no";'));
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await output(page).getByRole("button", { name: /^Main\.java:1: error/ }).click();
  await expect(page.locator(".cm-lintRange-error")).toBeInViewport();
});

test("the output is compared with the solution's", async ({ page }) => {
  const solution = readFileSync(new URL("../../content/patterns/memento/2/expected-output.txt", import.meta.url), "utf8");
  await answerRunsWith(page, { status: "SUCCESS", stdout: solution.replace(/keys \[\]\n$/, "keys [cave key]\n") });
  await page.goto("/patterns/memento/2");
  await expect(editor(page)).toBeVisible();
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(output(page).getByRole("status")).toContainText("Line 6 differs from the solution's output.");
  await expect(output(page).locator("mark")).toHaveText("Hero at the bridge, health 100, keys [cave key]");
  await expect(output(page)).toContainText("Hero at the bridge, health 100, keys []");
  const problemsFound = await violations(page);
  expect(problemsFound).toEqual([]);

  await answerRunsWith(page, { status: "SUCCESS", stdout: solution });
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect(output(page).getByRole("status")).toContainText("Your output matches the solution's.");
  await expect(output(page).locator("mark")).toHaveCount(0);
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

test("comparing shows both versions side by side, line by line", async ({ page }) => {
  await page.goto("/patterns/strategy");
  await expect(editor(page)).toBeVisible();
  const watched = page.getByRole("heading", { name: "Your task" });
  await watched.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  const before = await watched.boundingBox();

  await page.getByRole("tab", { name: "Compare" }).click();
  const yours = page.getByRole("group", { name: "Your code" });
  const solution = page.getByRole("group", { name: "Solution" });
  await page.getByRole("tab", { name: /ShippingCalculator/ }).click();
  const [left, right] = [await yours.boundingBox(), await solution.boundingBox()];
  expect(left?.x).toBe(0);
  expect(right?.x).toBeCloseTo(640, -1);
  // The same line is at the same height on both sides.
  const line = "public class ShippingCalculator {";
  expect((await yours.getByText(line).boundingBox())?.y).toBe((await solution.getByText(line).boundingBox())?.y);
  await expect(solution.locator("mark").first()).toBeVisible();
  expect(await violations(page)).toEqual([]);

  await page.getByRole("tab", { name: "Your code" }).click();
  await page.waitForTimeout(300);
  expect(Math.abs(((await watched.boundingBox())?.y ?? 0) - (before?.y ?? 0))).toBeLessThan(2);
});

test("comparing works on a phone, one version below the other", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/patterns/strategy");
  await showCode(page);
  await page.getByRole("tab", { name: "Compare" }).click();
  const yours = await page.getByRole("group", { name: "Your code" }).boundingBox();
  const solution = await page.getByRole("group", { name: "Solution" }).boundingBox();
  expect(solution?.x).toBe(yours?.x);
  expect(solution?.y).toBeGreaterThanOrEqual((yours?.y ?? 0) + (yours?.height ?? 0));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("hints open one at a time, and stay accessible", async ({ page }) => {
  await page.goto("/patterns/iterator");
  await page.getByRole("button", { name: "Show a hint" }).click();
  await expect(page.getByRole("group", { name: "Hint 1 of 2" })).toBeFocused();
  await expect(page.getByRole("group", { name: "Hint 2 of 2" })).toHaveCount(0);
  await page.getByRole("button", { name: "Show the next hint" }).click();
  await expect(page.getByRole("group", { name: "Hint 2 of 2" })).toContainText("LocalDate date = upcoming;");
  await expect(page.getByRole("button", { name: "Show the explanation" })).toBeVisible();
  expect(await violations(page)).toEqual([]);
});

test("long code in the text doesn't make the page wider than a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/patterns/command/2");
  await page.getByRole("button", { name: "Show a hint" }).click();
  await page.getByRole("button", { name: "Show the next hint" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("the explanation of the solution opens with its section link", async ({ page }) => {
  await page.goto("/patterns/strategy/2");
  const pane = page.getByRole("region", { name: "Explanation" });
  const text = pane.locator("section > div").last();
  await expect(page.getByRole("button", { name: "Show the explanation" })).toBeVisible();
  await expect(text.getByRole("listitem").first()).not.toBeVisible();
  await page.getByRole("link", { name: "What changed" }).click();
  await expect(text.getByRole("listitem").first()).toBeInViewport();
  await expect(page.getByRole("heading", { name: "What changed" })).toBeFocused();
});

test("opening the solution doesn't move what the learner is looking at", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/patterns/strategy");
  await expect(editor(page)).toBeVisible();
  const watched = page.getByText("Skip it when").first(); // Below the closed section.
  await watched.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  const top = async () => (await watched.boundingBox())?.y ?? 0;
  const before = await top();
  await page.getByRole("tab", { name: "Solution" }).click();
  await expect(page.getByRole("button", { name: "Show the explanation" })).toHaveCount(0);
  await page.waitForTimeout(300);
  expect(Math.abs((await top()) - before)).toBeLessThan(2);
});

// The section that explains the solution opens while the text is hidden. On phones, the watched text is below it.
for (const [width, height, text] of [[390, 800, "Skip it when"], [320, 568, "Skip it when"], [768, 1024, "Create ShippingMethod"]] as const) {
  test(`at ${width} px, a learner switches between text and code without losing their place`, async ({ page }) => {
    await answerRunsWith(page, { status: "SUCCESS", stdout: "hi\n" });
    await page.setViewportSize({ width, height });
    await page.goto("/patterns/strategy");
    const watched = page.getByRole("region", { name: "Explanation" }).locator("p, li").filter({ hasText: text }).first();
    await watched.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    const before = (await watched.boundingBox())?.y ?? 0;

    await showCode(page);
    await expect(watched).not.toBeVisible();
    await expect(editor(page)).toBeInViewport();
    await page.getByRole("tab", { name: "Solution" }).click();
    await page.getByRole("button", { name: "Run", exact: true }).click();
    await expect(output(page).getByText("hi", { exact: true })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

    await page.getByRole("button", { name: "Read", exact: true }).click();
    expect(Math.abs(((await watched.boundingBox())?.y ?? 0) - before)).toBeLessThan(2);
  });
}

for (const width of [390, 1024, 1280]) {
  test(`the section links have no scrollbar of their own at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/patterns/strategy");
    const list = page.getByRole("navigation", { name: "Lesson sections" }).getByRole("list");
    expect(await list.evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0);
  });
}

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

test("a learner practices choosing patterns, starting on the home page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Start practicing" }).click();
  await expect(page.getByText("Question 1 of 25")).toBeVisible();
  await page.getByRole("button", { name: "State" }).click();
  await expect(page.getByRole("heading", { name: "Strategy fits better here." })).toBeFocused();
  expect(await violations(page)).toEqual([]);
  await page.getByRole("link", { name: "Next question" }).click();
  await expect(page.getByText("Question 2 of 25")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Question 2 of 25")).toBeVisible();
});
