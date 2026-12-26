/** Adds one to a lesson's anonymous total. Learners never need to know if this fails. */
export function countLesson(slug: string): void {
  fetch(`/api/lessons/${slug}/done`, { method: "POST", keepalive: true }).catch(() => {});
}
