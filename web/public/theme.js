// Runs before anything is drawn, so a page never flashes in the other theme. src/lib/theme.ts and codeScheme.ts take over from here.
{
  let theme = "light";
  try {
    if (localStorage.getItem("ldp:theme") === "dark") theme = "dark";
    document.documentElement.dataset.code = localStorage.getItem("ldp:code-scheme") ?? "midnight";
  } catch {
    // Storage is blocked. The page is light.
  }
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="color-scheme"]').content = theme;
}
