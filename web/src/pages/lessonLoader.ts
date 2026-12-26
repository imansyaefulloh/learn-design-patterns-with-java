import type { LessonView } from "@/features/lesson/LessonView";
import { examplesOf, loadLesson, type Lesson } from "@/features/lesson/lessons";
import type { PracticePage } from "./PracticePage";

/** Fetches what lessons and the practice page need, so that a page can be complete the moment it appears. */
export class LessonLoader {
  /** Loaded separately, so the home page doesn't download the code editor. */
  View?: typeof LessonView;
  /** Loaded separately, because of all its questions. */
  Practice?: typeof PracticePage;
  private readonly lessons = new Map<string, Lesson>();

  lesson(id: string): Lesson | undefined {
    return this.lessons.get(id);
  }

  /** True if the page at this address needs nothing more. */
  isReady(pathname: string): boolean {
    if (isPractice(pathname)) return this.Practice !== undefined;
    const id = lessonId(pathname);
    return id === undefined || (this.View !== undefined && this.lessons.has(id));
  }

  /** Never fails. If something is missing afterwards, the page explains it, and the next visit tries again. */
  async prepare(pathname: string): Promise<void> {
    if (this.isReady(pathname)) return;
    const id = lessonId(pathname);
    try {
      if (id === undefined) {
        this.Practice = (await import("./PracticePage")).PracticePage;
        return;
      }
      const [{ LessonView: View }, lesson] = await Promise.all([import("@/features/lesson/LessonView"), loadLesson(id)]);
      this.View = View;
      this.lessons.set(id, lesson);
    } catch {
      // The page notices that something is missing.
    }
  }
}

const isPractice = (pathname: string) => /^\/practice(\/|$)/.test(pathname);

/** The example at this address, or undefined if it isn't an existing lesson page. */
function lessonId(pathname: string): string | undefined {
  const id = pathname.match(/^\/patterns\/(.+?)\/?$/)?.[1];
  return examplesOf(id?.split("/")[0] ?? "").find((example) => example.id === id)?.id;
}
