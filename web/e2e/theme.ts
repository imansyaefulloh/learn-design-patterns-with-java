import type { Page } from "@playwright/test";

/** Opens the following pages as somebody who chose this theme before. */
export const chooseTheme = (page: Page, theme: "light" | "dark") =>
  page.addInitScript((choice) => {
    if (choice === "dark") localStorage.setItem("ldp:theme", choice);
  }, theme);
