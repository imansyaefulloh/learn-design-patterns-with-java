import { useState } from "react";
import type { Lesson } from "./lessons";

/** The learner's own copy of the lesson's files. */
export function useWorkspace(lesson: Lesson) {
  const [files, setFiles] = useState(lesson.starter);

  function edit(name: string, content: string) {
    setFiles((current) => current.map((file) => (file.name === name ? { name, content } : file)));
  }

  return { files, edit };
}
