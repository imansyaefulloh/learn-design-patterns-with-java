import type { Lesson } from "@/features/lesson/lessons";

/** A tiny lesson for component tests. */
export const sampleLesson: Lesson = {
  slug: "strategy",
  version: 1,
  Explanation: () => <h2>Problem</h2>,
  diagramUrl: "data:image/svg+xml,",
  starter: [
    { name: "Main.java", content: "// my main" },
    { name: "Order.java", content: "// my order" },
  ],
  solution: [
    { name: "Main.java", content: "// solved main" },
    { name: "Discount.java", content: "// solved discount" },
  ],
};
