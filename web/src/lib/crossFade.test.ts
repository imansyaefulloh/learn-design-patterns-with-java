import { afterEach, describe, expect, it, vi } from "vitest";
import { crossFade } from "./crossFade";

const NAME = "view-transition-name";
const nameOf = (id: string) => document.getElementById(id)?.style.getPropertyValue(NAME);
const shared = () => document.querySelector<HTMLElement>("[data-drawing]");

/** Like a browser: remembers the old page, then applies the change. */
function browserWithTransitions() {
  let finish = () => {};
  const finished = new Promise<void>((resolve) => (finish = resolve));
  let named: string | undefined;
  Object.assign(document, {
    startViewTransition: (change: () => void) => {
      named = nameOf("old");
      change();
      return { ready: Promise.resolve(), finished };
    },
  });
  return { finish, namedBefore: () => named };
}

describe("crossFade", () => {
  afterEach(() => {
    Reflect.deleteProperty(document, "startViewTransition");
    document.body.innerHTML = "";
  });

  it("just applies the change where the browser can't animate it", () => {
    const change = vi.fn();
    crossFade(change, shared);
    expect(change).toHaveBeenCalledOnce();
  });

  it("connects the same drawing on both pages, and only while moving", async () => {
    document.body.innerHTML = `<svg id="old" data-drawing></svg>`;
    const browser = browserWithTransitions();
    crossFade(() => (document.body.innerHTML = `<svg id="new" data-drawing></svg>`), shared);
    expect(browser.namedBefore()).toBeTruthy();
    expect(nameOf("new")).toBe(browser.namedBefore());
    browser.finish();
    await vi.waitFor(() => expect(nameOf("new")).toBe(""));
  });

  it("never names two drawings when the old page stays in the document", () => {
    document.body.innerHTML = `<svg id="old"></svg><svg id="new"></svg>`;
    browserWithTransitions();
    let current = "old";
    crossFade(() => (current = "new"), () => document.getElementById(current));
    expect([nameOf("old"), nameOf("new")]).toEqual(["", expect.stringMatching(/./)]);
  });

  it("works when neither page has a shared drawing", () => {
    browserWithTransitions();
    const change = vi.fn();
    crossFade(change, () => null);
    expect(change).toHaveBeenCalledOnce();
  });
});
