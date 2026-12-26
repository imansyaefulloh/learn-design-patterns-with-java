import { Moon, Sun } from "lucide-react";
import { switchTheme, useTheme } from "@/lib/theme";

/** Shows what it switches to. Made for dark headers. */
export function ThemeSwitch({ className = "" }: { className?: string }) {
  const [next, Icon] = useTheme() === "dark" ? (["light", Sun] as const) : (["dark", Moon] as const);
  const label = `Switch to ${next} mode`;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={switchTheme}
      className={`grid size-9 shrink-0 place-items-center rounded-md text-on-dark-muted press hover:bg-editor hover:text-white ${className}`}
    >
      <Icon aria-hidden className="size-4.5" />
    </button>
  );
}
