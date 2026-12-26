import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { chooseScheme, currentScheme, followScheme, schemes } from "./codeScheme";

describe("code scheme", () => {
  beforeEach(() => followScheme());

  it("starts with the site's own scheme, and saves nothing", () => {
    expect(currentScheme()).toBe("midnight");
    expect(localStorage).toHaveLength(0);
  });

  it("saves a choice, until it's the site's own again", () => {
    chooseScheme("gruvbox");
    expect(currentScheme()).toBe("gruvbox");
    expect(localStorage.getItem("ldp:code-scheme")).toBe("gruvbox");
    chooseScheme("midnight");
    expect(currentScheme()).toBe("midnight");
    expect(localStorage).toHaveLength(0);
  });

  it("ignores a scheme that doesn't exist, and changes along with other tabs", () => {
    localStorage.setItem("ldp:code-scheme", "purple");
    window.dispatchEvent(new StorageEvent("storage"));
    expect(currentScheme()).toBe("midnight");
    localStorage.setItem("ldp:code-scheme", "monokai");
    window.dispatchEvent(new StorageEvent("storage"));
    expect(currentScheme()).toBe("monokai");
  });

  it("still changes when the browser refuses to save", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    chooseScheme("dracula");
    expect(currentScheme()).toBe("dracula");
    vi.restoreAllMocks();
  });
});

describe("colors", () => {
  const css = readFileSync("src/index.css", "utf8");
  const read = (block = "") => new Map([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(([, name = "", color = ""]) => [name, color]));
  const own = read(/:root \{(.*?)\n\}/s.exec(css)?.[1]);
  const luminance = (color: string) =>
    [1, 3, 5]
      .map((start) => parseInt(color.slice(start, start + 2), 16) / 255)
      .map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4))
      .reduce((sum, part, index) => sum + part * ([0.2126, 0.7152, 0.0722][index] ?? 0), 0);
  const contrast = (a: string, b: string) => {
    const [dark = 0, light = 0] = [luminance(a), luminance(b)].toSorted((x, y) => x - y);
    return (light + 0.05) / (dark + 0.05);
  };

  it.each(schemes.map(({ id }) => id))("of %s are complete and easy to read on every background", (id) => {
    const scheme = id === "midnight" ? own : read(new RegExp(`data-code="${id}"\\][^{]*\\{(.*?)\\n\\}`, "s").exec(css)?.[1]);
    const texts = ["on-dark", "on-dark-muted", "code-keyword", "code-type", "code-string", "code-number", "code-comment", "code-gutter"];
    const backgrounds = ["editor", "code-active", "editor-deep", "editor-mark"];
    // Line numbers are never on a marked line.
    for (const text of texts) {
      for (const background of backgrounds.slice(0, text === "code-gutter" ? 2 : undefined)) {
        const ratio = contrast(scheme.get(text) ?? "#000000", scheme.get(background) ?? "#000000");
        expect(ratio, `${text} on ${background}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
