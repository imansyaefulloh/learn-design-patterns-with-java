import type { ComponentProps } from "react";
import { useTheme } from "@/lib/theme";

/** A picture that has a version for dark mode. */
export function ThemedImage({ src, dark, ...image }: ComponentProps<"img"> & { dark: string | undefined }) {
  return <img {...image} src={(useTheme() === "dark" && dark) || src} />;
}
