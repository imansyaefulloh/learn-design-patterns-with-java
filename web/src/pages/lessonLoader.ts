import type { LessonView } from "@/features/lesson/LessonView";
import { examplesOf, loadLesson, type Lesson } from "@/features/lesson/lessons";

/** Fetches what lesson pages need, so that a page can be complete the moment it appears. */
export class LessonLoader {
  /** Loaded separately, so the home page doesn't download the code editor. */
  View?: typeof LessonView;
  private readonly lessons = new Map<string, Lesson>();

  lesson(id: string): Lesson | undefined {
    return this.lessons.get(id);
  }

  /** True if the page at this address needs nothing more. */
  isReady(pathname: string): boolean {
    const id = lessonId(pathname);
    return id === undefined || (this.View !== undefined && this.lessons.has(id));
  }

  /** Never fails. If something is missing afterwards, the page explains it, and the next visit tries again. */
  async prepare(pathname: string): Promise<void> {
    const id = lessonId(pathname);
    if (id === undefined || this.isReady(pathname)) return;
    try {
      const [{ LessonView: View }, lesson] = await Promise.all([import("@/features/lesson/LessonView"), loadLesson(id)]);
      this.View = View;
      this.lessons.set(id, lesson);
    } catch {
      // The lesson page notices that its lesson is missing.
    }
  }
}

/** The example at this address, or undefined if it isn't an existing lesson page. */
function lessonId(pathname: string): string | undefined {
  const id = pathname.match(/^\/patterns\/(.+?)\/?$/)?.[1];
  return examplesOf(id?.split("/")[0] ?? "").find((example) => example.id === id)?.id;
}
