import { useEffect, useEffectEvent, useRef, useState } from "react";
import { readProgress, writeProgress, type Progress } from "@/features/progress/progressStore";
import { countLesson } from "@/lib/countLesson";
import { sortFiles, type Lesson, type SourceFile } from "./lessons";

const SAVE_DELAY_MS = 400;

/** The learner's own copy of a lesson's files, saved in the browser. */
export function useWorkspace(lesson: Lesson) {
  const [progress, setProgress] = useState<Progress>(() => {
    const saved = readProgress(lesson.id);
    if (saved?.files) return saved;
    return { files: null, done: saved?.done ?? false, counted: saved?.counted, version: lesson.version, updatedAt: "" };
  });
  const [canSave, setCanSave] = useState(true);
  const files = progress.files ?? lesson.starter;

  const unsaved = useRef(false);
  const save = useEffectEvent(() => {
    if (!unsaved.current) return;
    unsaved.current = false;
    setCanSave(writeProgress(lesson.id, { ...progress, updatedAt: new Date().toISOString() }));
  });

  useEffect(() => {
    const timer = setTimeout(() => save(), SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [progress]);

  // Don't lose the last few keystrokes when the learner leaves.
  useEffect(() => {
    const saveNow = () => save();
    window.addEventListener("pagehide", saveNow);
    return () => {
      window.removeEventListener("pagehide", saveNow);
      saveNow();
    };
  }, []);

  function update(change: Partial<Progress>) {
    unsaved.current = true;
    setProgress((current) => ({ ...current, ...change }));
  }

  function updateFiles(change: (files: SourceFile[]) => SourceFile[]) {
    unsaved.current = true;
    setProgress((current) => ({ ...current, files: change(current.files ?? lesson.starter) }));
  }

  return {
    files,
    canSave,
    done: progress.done,
    /** The lesson changed after the learner started editing. */
    outdated: progress.files !== null && progress.version !== lesson.version,
    edit: (name: string, content: string) =>
      updateFiles((current) => current.map((file) => (file.name === name ? { name, content } : file))),
    add: (name: string) =>
      updateFiles((current) =>
        sortFiles([...current, { name, content: `public class ${name.replace(".java", "")} {\n\n}\n` }]),
      ),
    remove: (name: string) => updateFiles((current) => current.filter((file) => file.name !== name)),
    reset: () => update({ files: null, version: lesson.version }),
    keepCode: () => update({ version: lesson.version }),
    toggleDone: () => {
      // Totals are per pattern, so extra examples stay out of them.
      if (!progress.done && !progress.counted && lesson.id === lesson.slug) countLesson(lesson.slug);
      const change = { done: !progress.done, counted: true };
      update(change);
      // Saved at once, because the next lesson may show this mark right away.
      setCanSave(writeProgress(lesson.id, { ...progress, ...change, updatedAt: new Date().toISOString() }));
    },
  };
}
