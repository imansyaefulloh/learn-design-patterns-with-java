import { expect, test, type Page } from "@playwright/test";
import { violations } from "./violations";

for (const width of [320, 390, 768, 1024, 1280, 1600]) {
  test(`messy and fixed code are together at ${width} px, and nothing below them moves`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const place = async (name: string) => (await page.getByRole("group", { name }).boundingBox()) ?? { x: 0, y: 0, width: 0 };
    const [messy, strategy] = [await place("Messy"), await place("With Strategy")];
    if (width >= 1024) expect(strategy.x).toBeGreaterThan(messy.x + messy.width);
    else expect(strategy.y).toBeGreaterThan(messy.y);

    const next = page.getByRole("region", { name: /You understand a pattern/ });
    const top = () => next.evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    const before = await top();
    await page.getByRole("region", { name: "Messy code" }).scrollIntoViewIfNeeded();
    await expect(page.getByText("3 methods edited", { exact: true })).toBeVisible();
    expect(await top()).toBe(before);
    await page.getByRole("button", { name: "Undo", exact: true }).click();
    expect(await top()).toBe(before);
    await page.getByRole("button", { name: "Add it", exact: true }).click();
    if (width >= 1024) {
      // Side by side, all code is visible without scrolling sideways.
      for (const name of ["Messy", "With Strategy"]) {
        expect(await page.getByRole("group", { name }).getByRole("region").evaluate((pre) => pre.scrollWidth - pre.clientWidth)).toBe(0);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    // Lines that are still fading in count as faint, so it may take a second look.
    await expect.poll(() => names(page)).toEqual([]);
  });
}

test("the fixed half takes over when the Hero scrolls away", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  // How much of the screen is still messy.
  const messy = () => page.locator(".hero-fixed").evaluate((half) => parseFloat(getComputedStyle(half).clipPath.split(" ").at(-1) ?? ""));
  expect(await messy()).toBe(50);
  await page.locator(".hero").evaluate((hero) => window.scrollTo({ top: hero.scrollHeight - 400, behavior: "instant" }));
  await expect.poll(messy).toBeLessThan(35);
});

test("the messy letters fall into place at the button that fixes them", async ({ page }) => {
  await page.goto("/");
  const crooked = () => page.locator(".letter").evaluateAll((letters) => letters.filter((letter) => parseFloat(getComputedStyle(letter).rotate) !== 0 && getComputedStyle(letter).rotate !== "none").length);
  await expect.poll(crooked).toBe(9);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("From messy Java to design patterns");
  await page.getByRole("link", { name: "Start with Strategy" }).hover();
  await expect.poll(crooked).toBe(0);
});

test("a new line comes in at its own place, not across the others", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("region", { name: "Messy code" }).scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await page.getByRole("button", { name: "Add it", exact: true }).click();
  const line = page.getByRole("region", { name: "With Strategy code" }).getByText("class Drone implements Shipping {");
  const start = await line.evaluate((code) => {
    const element = code.closest(".hero-line") as HTMLElement;
    const animation = element.getAnimations().find((candidate) => (candidate as CSSAnimation).animationName === "added");
    if (!animation) return undefined;
    animation.pause();
    animation.currentTime = 0;
    const first = element.getBoundingClientRect().top;
    animation.finish();
    return Math.abs(first - element.getBoundingClientRect().top);
  });
  expect(start).toBeLessThan(1);
});

test("the Hero has one main button, and its change can be undone with the keyboard", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".hero");
  const amber = await hero.locator("a, button").evaluateAll((all) => all.filter((element) => getComputedStyle(element).backgroundColor === "rgb(255, 180, 84)").map((element) => element.textContent?.trim()));
  expect(amber).toEqual(["Start with Strategy"]);
  await expect(hero.getByRole("group", { name: /drone delivery/ }).getByRole("button")).toHaveCount(1);

  await hero.getByRole("region", { name: "With Strategy code" }).scrollIntoViewIfNeeded();
  await expect(hero.getByText("3 methods edited", { exact: true })).toBeVisible();
  await hero.getByRole("button", { name: "Undo" }).focus();
  await page.keyboard.press("Enter");
  await expect(hero.getByText("class Drone implements Shipping {")).toHaveCount(0);
  await expect(hero.getByRole("button", { name: "Add it" })).toBeFocused();
  await expect.poll(() => names(page)).toEqual([]);
});

test("a question on the landing page can be answered right there", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Which pattern fits?" });
  await section.getByRole("button", { name: "Strategy" }).click();
  await expect(section.getByText("State fits better here.")).toBeVisible();
  expect((await violations(page)).map(({ id }) => id)).toEqual([]);
});

const names = async (page: Page) => (await violations(page)).map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target.join(" ")) }));

/** Clicks what is on the screen. click() may scroll first, and scrolling is what changes the story. */
async function clickInPlace(page: Page, name: string) {
  const button = page.getByRole("button", { name });
  await expect(button).toBeInViewport({ ratio: 1 });
  const { x, y, width, height } = (await button.boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
  await page.mouse.click(x + width / 2, y + height / 2);
}

for (const [width, height] of [[1024, 680], [1280, 800], [1600, 1000]] as const) {
  test(`the lesson story changes its code while scrolling at ${width} px, and stays in view`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const story = page.getByRole("region", { name: /You understand a pattern/ });
    const steps = story.getByRole("listitem").filter({ has: page.getByRole("heading", { level: 3 }) });
    const code = story.getByRole("region", { name: "ParcelTracker.java" });
    const scrollTo = async (index: number) => {
      await steps.nth(index).evaluate((step) => step.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect(steps.nth(index)).toHaveAttribute("aria-current", "step");
    };

    await scrollTo(0);
    await expect(code.getByText("email.sendUpdate(status);")).toHaveCSS("opacity", "1");

    await scrollTo(1);
    await expect(code).toBeHidden();
    await clickInPlace(page, "Warehouse");
    await clickInPlace(page, "Deliver the parcel");
    await expect(story.getByRole("status").getByRole("listitem")).toHaveCount(3);
    await expect.poll(() => names(page)).toEqual([]);

    for (const index of [2, 3]) {
      await scrollTo(index);
      const place = await code.boundingBox();
      expect(place?.y).toBeGreaterThan(0);
      expect((place?.y ?? 0) + (place?.height ?? 0)).toBeLessThan(height);
      expect(await code.evaluate((pre) => pre.scrollWidth - pre.clientWidth)).toBe(0);
    }
    await expect(story.getByRole("group", { name: "Output" })).toBeVisible();
    await expect(story.getByRole("button", { name: "Deliver the parcel" })).toBeHidden();
    await expect.poll(() => names(page)).toEqual([]);

    await scrollTo(0);
    await expect(code.locator('[data-shown="true"]')).toHaveCount(9);
  });
}

test("the lesson story works with the keyboard alone", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.getByRole("region", { name: "With Strategy code" }).evaluate((code: HTMLElement) => code.focus({ preventScroll: true }));
  await page.getByRole("heading", { name: "Meet the pattern" }).evaluate((step) => step.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(page.getByRole("button", { name: "Email" })).toBeVisible();
  // Hidden steps don't catch the focus on the way.
  for (const name of ["Email", "Support screen", "Warehouse"]) {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name })).toBeFocused();
  }
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Deliver the parcel" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Warehouse: P-17 is delivered")).toBeVisible();
});

for (const width of [320, 390, 768]) {
  test(`the lesson story has buttons at ${width} px, and nothing below it moves`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const top = () => page.locator("#patterns").evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    const before = await top();
    for (const name of ["Pattern", "Fix", "Compare", "Problem"]) {
      await page.getByRole("button", { name, exact: true }).click();
      await expect(page.getByRole("button", { name, exact: true })).toHaveAttribute("aria-current", "step");
      expect(await top()).toBe(before);
      await expect.poll(() => names(page)).toEqual([]);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("picking a problem leaves the patterns that help, and the way to a lesson still works", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const wall = page.locator("#patterns");
  const banner = wall.getByRole("heading", { level: 3 });
  await wall.scrollIntoViewIfNeeded();
  // Quickly one after the other, while the first one still moves.
  await wall.getByRole("button", { name: "Users want an undo button" }).click();
  await wall.getByRole("button", { name: "My if branches keep growing" }).click();
  await expect(banner).toHaveText(["Behavioral"]);
  await expect(wall.getByRole("heading", { level: 4 })).toHaveText(["Strategy", "State"]);
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.change)).toBeUndefined();
  await expect.poll(() => names(page)).toEqual([]);
  await wall.getByRole("link", { name: /^State/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "State" })).toBeVisible();
});

test("the next card takes the focus, and the deck keeps its size", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const deck = page.getByRole("region", { name: "Which pattern fits?" });
  const card = deck.getByRole("group");
  await deck.getByRole("button", { name: "State" }).click();
  const height = (await card.boundingBox())?.height ?? 0;
  for (const [button, next, answer] of [["Next card", "Card 2 of 3", "No pattern needed"], ["Next card", "Card 3 of 3", "Decorator"]] as const) {
    await deck.getByRole("button", { name: button }).click();
    await expect(deck.getByRole("group", { name: next })).toBeFocused();
    await deck.getByRole("button", { name: answer }).click();
    expect(Math.abs(((await card.boundingBox())?.height ?? 0) - height)).toBeLessThan(30);
    await expect.poll(() => names(page)).toEqual([]);
  }
  await deck.getByRole("button", { name: "Finish" }).click();
  await expect(deck.getByRole("group", { name: "All cards done" })).toBeFocused();
  await expect.poll(() => names(page)).toEqual([]);
});

test("a drawing acts out its pattern when pointed at", async ({ page }) => {
  await page.goto("/");
  const tile = page.getByRole("link", { name: /^Builder/ });
  await tile.scrollIntoViewIfNeeded();
  // Counted as they start, because on a busy machine the first may be over before the last begins.
  await tile.evaluate((element) => {
    element.dataset.started = "0";
    element.addEventListener("animationstart", (event) => {
      if ((event as AnimationEvent).animationName.startsWith("act-")) element.dataset.started = String(Number(element.dataset.started) + 1);
    });
  });
  const playing = () => tile.evaluate((element) => element.getAnimations({ subtree: true }).filter((animation) => (animation as CSSAnimation).animationName?.startsWith("act-")).length);
  expect(await playing()).toBe(0);
  await tile.hover();
  await expect(tile).toHaveAttribute("data-started", "3");
  await expect.poll(playing).toBe(0);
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
  // The change is already made, and can still be undone.
  await expect(page.getByText("3 methods edited", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await page.getByRole("button", { name: "Add it" }).click();
  await page.getByRole("button", { name: "Users want an undo button" }).click();
  await page.getByRole("button", { name: "State", exact: true }).click();
  await page.getByRole("button", { name: "Next card" }).click();
  await page.getByRole("link", { name: /^Memento/ }).hover();
  expect(await page.evaluate(() => document.getAnimations().filter((animation) => !(animation instanceof CSSTransition)).length)).toBe(0);
  const visible = await page.locator(".reveal, .grow-in, .arrive").evaluateAll((all) => all.every((element) => getComputedStyle(element).opacity === "1"));
  expect(visible).toBe(true);
});
