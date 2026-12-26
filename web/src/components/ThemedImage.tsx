import type { ComponentProps } from "react";

/** Shows the dark version of a picture when the device is in dark mode. */
export function ThemedImage({ dark, ...image }: ComponentProps<"img"> & { dark: string | undefined }) {
  return (
    <picture className="contents">
      {/* Hidden, or it takes a place of its own in a grid. */}
      <source className="hidden" srcSet={dark} media="(prefers-color-scheme: dark)" />
      <img {...image} />
    </picture>
  );
}
