import { fileURLToPath } from "node:url";
import mdx from "@mdx-js/rollup";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { groupWhatChanged } from "./groupWhatChanged.ts";

const root = fileURLToPath(new URL("..", import.meta.url));

export default defineConfig({
  plugins: [{ enforce: "pre", ...mdx({ rehypePlugins: [groupWhatChanged] }) }, react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    // Lessons live outside web/, so their React imports must resolve from here.
    dedupe: ["react", "react-dom"],
  },
  build: {
    // The code editor is large, but it only loads on lesson pages.
    chunkSizeWarningLimit: 650,
    rolldownOptions: {
      output: {
        codeSplitting: {
          // One download per lesson, not one per source file.
          groups: [
            {
              name: (id) => {
                const slug = /content\/patterns\/([^/]+)\//.exec(id)?.[1];
                return slug ? `lesson-${slug}` : null;
              },
            },
          ],
        },
      },
    },
  },
  server: {
    fs: { allow: [root] },
    proxy: { "/api": process.env.API_URL ?? "http://localhost:8080" },
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
    coverage: {
      include: ["src/features/**"],
      thresholds: { lines: 80 },
    },
  },
});
