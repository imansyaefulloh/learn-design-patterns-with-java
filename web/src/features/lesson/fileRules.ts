import type { SourceFile } from "./lessons";

export const MAIN_FILE = "Main.java";
const MAX_FILES = 20;
const NAME = /^[A-Z][A-Za-z0-9_]{0,94}\.java$/;

/** Checks a name typed by the learner, using the same rules as the run API. */
export function checkNewFile(input: string, files: SourceFile[]): { name: string } | { error: string } {
  const trimmed = input.trim();
  const name = trimmed.endsWith(".java") ? trimmed : `${trimmed}.java`;
  if (!NAME.test(name)) {
    return { error: "Use a class name such as Order: a capital letter first, then letters, digits or _." };
  }
  const existing = files.find((file) => file.name.toLowerCase() === name.toLowerCase());
  if (existing) return { error: `${existing.name} already exists.` };
  if (files.length >= MAX_FILES) return { error: `A lesson can have at most ${MAX_FILES} files.` };
  return { name };
}
