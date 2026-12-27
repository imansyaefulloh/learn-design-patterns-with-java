import { expect, test, type Page } from "@playwright/test";
import { violations } from "./violations";

const done = (page: Page) => expect(page.locator(".window").getByText("The output matches the solution's.").first()).toBeVisible();
const settled = (page: Page) => page.waitForFunction(() => document.getAnimations().every((animation) => !(animation.timeline instanceof DocumentTimeline) || animation.playState === "finished"));

for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1280, 800], [1600, 1000]] as const) {
  test(`the lesson window shows messy code and the fix at ${width} px, and nothing below it moves`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const next = page.getByRole("region", { name: /You understand a pattern/ });
    const top = () => next.evaluate((element) => (element as HTMLElement).offsetTop);
    const before = await top();
    await settled(page);
    const box = async (name: string) => (await page.locator(".window").getByRole("region", { name }).boundingBox()) ?? { x: 0, y: 0, width: 0, height: 0 };
    const [messy, fix] = [await box("Messy"), await box("With Strategy")];
    // The window leans back, so the boxes around its halves overlap a little.
    if (width >= 768) expect(fix.x).toBeGreaterThanOrEqual(messy.x + messy.width - 4);
    else expect(fix.y).toBeGreaterThanOrEqual(messy.y + messy.height - 1);
    if (width >= 1024) {
      // The whole window is there without scrolling, output included.
      const window = (await page.locator(".window").boundingBox()) ?? { y: 0, height: 9999 };
      expect(window.y + window.height).toBeLessThanOrEqual(height);
    }
    await page.locator(".window").getByRole("region", { name: "With Strategy" }).scrollIntoViewIfNeeded();
    await done(page);
    expect(await top()).toBe(before);
    if (width >= 390) for (const code of await page.locator(".window pre").all()) expect(await code.evaluate((pre) => pre.scrollWidth - pre.clientWidth)).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect.poll(() => names(page)).toEqual([]);
  });
}

for (const [width, height] of [[1024, 768], [1280, 800], [1440, 900], [1920, 950], [1920, 1080], [2560, 1300], [3840, 2000]] as const) {
  test(`the Hero fills a screen of ${width} x ${height}, and its content grows along`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await settled(page);
    const hero = (await page.locator(".hero").boundingBox()) ?? { height: 0 };
    expect(hero.height).toBeGreaterThanOrEqual(height);
    expect(hero.height).toBeLessThan(height + 8);
    const window = (await page.locator(".window").boundingBox()) ?? { y: 0, height: 0 };
    expect(window.y + window.height).toBeLessThanOrEqual(height);
    // Not a small window in a large dark area.
    expect(window.height / height).toBeGreaterThan(0.48);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const code of await page.locator(".window pre").all()) expect(await code.evaluate((pre) => pre.scrollWidth - pre.clientWidth)).toBe(0);
  });
}

test("the Hero isn't stretched on an upright tablet", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 1366 });
  await page.goto("/");
  expect((await page.locator(".hero").boundingBox())?.height).toBeLessThan(850);
});

test("the Hero has one main button, and the fix can be played again with the keyboard", async ({ page }) => {
  await page.goto("/");
  const amber = await page.locator(".hero").locator("a, button").evaluateAll((all) => all.filter((element) => getComputedStyle(element).backgroundColor === "rgb(255, 180, 84)").map((element) => element.textContent?.trim()));
  expect(amber).toEqual(["Start with Strategy"]);
  await done(page);
  const again = page.getByRole("button", { name: "Play again" });
  await again.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".window [aria-current='step']")).toHaveText("Fix");
  await expect(again).toBeFocused();
  // Readable while it's typing, too.
  expect(await names(page)).toEqual([]);
  await done(page);
});

test("the lesson window leans back, and stands up while scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await settled(page);
  const lean = () => page.locator(".window").evaluate((element) => new DOMMatrix(getComputedStyle(element).transform).m23);
  expect(await lean()).toBeGreaterThan(0.05);
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: "instant" }));
  await expect.poll(lean).toBeCloseTo(0, 3);
});

test("a question on the landing page can be answered right there", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "Which pattern fits?" });
  await section.getByRole("button", { name: "Strategy" }).click();
  await expect(section.getByText("State fits better here.")).toBeVisible();
  expect((await violations(page)).map(({ id }) => id)).toEqual([]);
});

const names = async (page: Page) => (await violations(page)).map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target.join(" ")) }));

const steps = ["Pattern", "Fix", "Compare", "Problem"];

for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1024, 680], [1280, 800], [1600, 1000]] as const) {
  test(`the four steps of a lesson open in place at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const story = page.getByRole("region", { name: /You understand a pattern/ });
    const top = () => page.locator("#patterns").evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
    const before = await top();
    if (width >= 1024) expect((await story.locator(".steps").boundingBox())?.height).toBeLessThan(height);
    for (const name of steps) {
      const button = story.getByRole("button", { name, exact: true });
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      const body = story.getByRole("region", { name, exact: true });
      // Once the steps stopped moving.
      await expect.poll(() => story.locator(".step").evaluateAll((all) => all.flatMap((step) => step.getAnimations()).length)).toBe(0);
      // Closed steps show their title only, and nothing that is cut off.
      await expect.poll(() => story.locator('.step[data-open="false"] .step-body').evaluateAll((all) => all.map((element) => getComputedStyle(element).opacity))).toEqual(["0", "0", "0"]);
      // A step at a fraction of a pixel loses a little of its title to rounding.
      await expect(button).toBeInViewport({ ratio: 0.99 });
      if (name === "Pattern") {
        await story.getByRole("button", { name: "Warehouse" }).click();
        await story.getByRole("button", { name: "Deliver the parcel" }).click();
      }
      // Everything fits in the open step. Only code may be wider, because it scrolls.
      await expect.poll(() => body.evaluate((element) => {
        const step = (element.closest(".step") as HTMLElement).getBoundingClientRect();
        return [...element.querySelectorAll("*")].filter((part) => !part.closest("pre, svg")).filter((part) => {
          const box = part.getBoundingClientRect();
          return box.width > 0 && (box.left < step.left || box.right > step.right + 1 || box.bottom > step.bottom + 1);
        }).map((part) => part.textContent);
      })).toEqual([]);
      if (width < 1024) {
        // The title is level with its stop.
        const [title, stop] = [await button.boundingBox(), await story.locator('.step[data-open="true"] .stop').boundingBox()];
        expect(Math.abs((title?.y ?? 0) + (title?.height ?? 0) / 2 - (stop?.y ?? 0) - (stop?.height ?? 0) / 2)).toBeLessThan(3);
      }
      await expect.poll(top).toBe(before);
      await expect.poll(() => names(page)).toEqual([]);
      if (width >= 1024) {
        // Nor is any code squeezed.
        for (const pre of await body.locator("pre").all()) expect(await pre.evaluate((element) => [element.scrollWidth - element.clientWidth, element.scrollHeight - element.clientHeight])).toEqual([0, 0]);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test("a step's title stays on the screen, also when the section is still rising into place", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const steps = page.locator(".steps");
  // Scrolled and pressed at once, before the browser moved the section to its place.
  await steps.evaluate((element) => {
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY + 300, behavior: "instant" });
    element.querySelectorAll<HTMLElement>("h3 button")[1]?.click();
  });
  const title = page.getByRole("button", { name: "Pattern", exact: true });
  await expect(title).toHaveAttribute("aria-expanded", "true");
  await expect.poll(() => steps.locator(".step").evaluateAll((all) => all.flatMap((step) => step.getAnimations()).length)).toBe(0);
  await expect(title).toBeInViewport({ ratio: 1 });
});

test("the parcel travels to the step that was opened", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const story = page.getByRole("region", { name: /You understand a pattern/ });
  for (const name of steps) {
    await story.getByRole("button", { name, exact: true }).click();
    await expect.poll(async () => {
      const title = await story.getByRole("heading", { name, exact: true }).boundingBox();
      const parcel = await story.locator(".parcel").boundingBox();
      return Math.abs((title?.x ?? 0) - (parcel?.x ?? 999));
    }).toBeLessThan(2);
  }
});

test("the steps of a lesson work with the keyboard alone", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Pattern", exact: true }).focus();
  await page.keyboard.press("Enter");
  for (const name of ["Email", "Support screen", "Warehouse"]) {
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name })).toBeFocused();
  }
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Deliver the parcel" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Warehouse: P-17 is delivered").first()).toBeVisible();
  // Closed steps don't catch the focus.
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Fix", exact: true })).toBeFocused();
});

for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1280, 800]] as const) {
  test(`a problem is answered where it was picked at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const finder = page.getByRole("region", { name: /bothering you/ });
    for (const problem of ["Users want an undo button", "My constructor takes ten arguments", "Many classes need the same news", "My if branches keep growing"]) {
      const button = finder.getByRole("button", { name: problem });
      await button.scrollIntoViewIfNeeded();
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      // The row stays under the pointer, although an answer above it may have closed.
      expect(await button.evaluate((element) => element.matches(":hover"))).toBe(true);
      const [row, answer] = [await button.boundingBox(), await finder.locator(".answer").boundingBox()];
      if (width >= 1024) expect(answer?.x).toBeGreaterThanOrEqual((row?.x ?? 0) + (row?.width ?? 0) - 1);
      else expect(Math.abs((answer?.y ?? 0) - (row?.y ?? 0) - (row?.height ?? 0))).toBeLessThan(2);
      // Nothing is cut off, once the answer has come in.
      await expect.poll(() => finder.locator(".answer").evaluate((element) => element.scrollHeight <= element.clientHeight && element.scrollWidth <= element.clientWidth)).toBe(true);
      await expect.poll(() => names(page)).toEqual([]);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await finder.getByRole("link", { name: "Open the State lesson" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "State" })).toBeVisible();
  });
}

test("on wide screens, no answer moves the patterns below", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const top = () => page.locator("#patterns").evaluate((element) => element.getBoundingClientRect().top + window.scrollY);
  const before = await top();
  for (const button of await page.getByRole("region", { name: /bothering you/ }).getByRole("button").all()) {
    await button.click();
    expect(await top()).toBe(before);
  }
});

for (const width of [390, 1280]) {
  test(`a category's link leads to its whole group at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.getByRole("link", { name: "Behavioral 10 patterns" }).click();
    const group = page.getByRole("region", { name: "Behavioral" });
    // Right below the bar at the top, which is 56 px high.
    await expect.poll(async () => Math.round((await group.boundingBox())?.y ?? -1)).toBeGreaterThanOrEqual(56);
    await expect.poll(async () => Math.round((await group.boundingBox())?.y ?? 999)).toBeLessThan(116);
  });
}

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

for (const width of [320, 390, 768, 1024, 1280]) {
  test(`the small diagram shows what a line of code means at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const section = page.getByRole("region", { name: /questions/i });
    await section.getByRole("img").scrollIntoViewIfNeeded();
    const height = async () => (await section.boundingBox())?.height;
    const before = await height();
    for (const kind of ["uses", "extends", "implements"]) {
      const button = section.getByRole("button", { name: new RegExp(`^${kind}`) });
      await button.click();
      await expect(section.locator(`.relation[data-kind="${kind}"]`)).toHaveAttribute("data-chosen", "true");
      expect(await height()).toBe(before);
      expect(await button.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
      await expect.poll(() => names(page)).toEqual([]);
    }
    // Names in the boxes are still readable.
    const small = await section.locator("svg[role=img] text").evaluateAll((all) => Math.min(...all.map((text) => text.getBoundingClientRect().height)));
    expect(small).toBeGreaterThan(10);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

for (const theme of ["light", "dark"]) {
  test(`the small diagram doesn't use a category's color in the ${theme} theme`, async ({ page }) => {
    await page.addInitScript((chosen) => { if (chosen === "dark") localStorage.setItem("ldp:theme", chosen); }, theme);
    await page.goto("/");
    const section = page.getByRole("region", { name: /questions/i });
    await section.getByRole("img").scrollIntoViewIfNeeded();
    const color = (name: string) => page.evaluate((variable) => {
      const probe = document.body.appendChild(document.createElement("i"));
      probe.style.color = `var(--${variable})`;
      const result = getComputedStyle(probe).color;
      probe.remove();
      return result;
    }, name);
    const primary = await color("primary");
    expect(primary).not.toBe(await color("behavioral"));
    await expect(section.locator('.relation[data-chosen="true"]')).toHaveCSS("stroke", primary);
    for (const box of await section.locator('.class-box[data-chosen="true"] rect').all()) await expect(box).toHaveCSS("stroke", primary);
    await expect(section.getByRole("button", { pressed: true })).toHaveCSS("border-top-color", primary);
    await expect(section.locator(".is-interface rect")).toHaveCSS("fill", await color("secondary"));
  });
}

test("all questions and the small diagram fit on one screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  expect((await page.getByRole("region", { name: /questions/i }).boundingBox())?.height).toBeLessThanOrEqual(800);
});

test("pointing at a line of code is enough to see it in the diagram", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const section = page.getByRole("region", { name: /questions/i });
  const line = section.getByRole("button", { name: /^extends/ });
  await line.scrollIntoViewIfNeeded();
  // The section rises into place while it's scrolled into view, and the pointer has to wait for that.
  await expect(section.locator(".reveal").last()).toHaveCSS("opacity", "1");
  await line.hover();
  await expect(section.locator('.relation[data-chosen="true"]')).toHaveAttribute("data-kind", "extends");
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

test("the longest name of a lesson fits on a button on a very small phone", async ({ page }) => {
  await page.goto("/patterns/chain-of-responsibility/2");
  await page.getByRole("tabpanel").getByRole("textbox").click();
  await page.keyboard.type("// ");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("ldp:v1:chain-of-responsibility/2"))).toContain("// ");
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/");
  for (const name of [/^Continue with Chain of Responsibility, example 2/, /^Open the Chain of Responsibility lesson/]) {
    const box = await page.getByRole("link", { name }).boundingBox();
    expect(box?.x).toBeGreaterThanOrEqual(24);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(296);
  }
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
  // The fix is already there.
  await done(page);
  await page.getByRole("button", { name: "Users want an undo button" }).click();
  await page.getByRole("button", { name: "State", exact: true }).click();
  await page.getByRole("button", { name: "Next card" }).click();
  await page.getByRole("link", { name: /^Memento/ }).hover();
  expect(await page.evaluate(() => document.getAnimations().filter((animation) => !(animation instanceof CSSTransition)).length)).toBe(0);
  const visible = await page.locator(".reveal, .grow-in, .arrive").evaluateAll((all) => all.every((element) => getComputedStyle(element).opacity === "1"));
  expect(visible).toBe(true);
});
