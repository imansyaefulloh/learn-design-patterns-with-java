// Runs before anything is drawn, so a page never flashes in the other theme. src/lib/theme.ts and codeScheme.ts take over from here.
{
  let choice = null;
  try {
    choice = localStorage.getItem("ldp:theme");
    document.documentElement.dataset.code = localStorage.getItem("ldp:code-scheme") ?? "midnight";
  } catch {
    // Storage is blocked. The device decides.
  }
  const device = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = choice === "light" || choice === "dark" ? choice : device;
}
