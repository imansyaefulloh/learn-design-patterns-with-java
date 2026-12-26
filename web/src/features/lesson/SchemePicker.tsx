import { Palette } from "lucide-react";
import { chooseScheme, schemes, useScheme } from "@/lib/codeScheme";

/** A native list, so arrow keys preview each scheme. Small phones only show the icon. */
export function SchemePicker() {
  return (
    <label className="relative ml-auto flex h-8 shrink-0 items-center rounded-md text-on-dark-muted transition-colors hover:text-white has-focus-visible:outline-2 has-focus-visible:outline-ring max-sm:w-8">
      <Palette aria-hidden className="pointer-events-none absolute left-2 size-4" />
      <select
        aria-label="Color scheme of the code"
        title="Color scheme of the code"
        value={useScheme()}
        onChange={(event) => chooseScheme(event.target.value)}
        className="h-full w-full cursor-pointer rounded-md bg-transparent pr-1 pl-8 text-sm font-medium outline-none max-sm:opacity-0"
      >
        {schemes.map(({ id, name }) => (
          <option key={id} value={id} className="bg-editor-deep text-on-dark">{name}</option>
        ))}
      </select>
    </label>
  );
}
