import { cva } from "class-variance-authority";

/** The look of the main action, for links and buttons. A screen has one at a time. */
export const mainButton = cva("inline-flex items-center justify-center rounded-md bg-amber font-semibold text-ink press hover:bg-white disabled:opacity-60", {
  variants: {
    size: {
      large: "min-h-13 gap-2.5 px-6 py-3 text-lg",
      medium: "min-h-12 gap-2 px-5",
      small: "h-11 gap-2 px-4",
      /** In a toolbar or the navbar. */
      bar: "h-9 gap-2 px-4 text-sm whitespace-nowrap",
      /** Next to a field in a toolbar. */
      tiny: "px-2 py-1 text-xs",
    },
  },
});
