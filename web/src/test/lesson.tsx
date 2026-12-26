import type { ElementType } from "react";
import type { Lesson } from "@/features/lesson/lessons";

/** A tiny lesson for component tests. */
export const sampleLesson: Lesson = {
  id: "strategy",
  slug: "strategy",
  version: 1,
  // Like a compiled MDX file, it uses the components it is given.
  Explanation: ({ components = {} }) => {
    const { h2: H2 = "h2", pre: Pre = "pre" } = components as { h2?: ElementType; pre?: ElementType };
    return (
      <>
        <H2>Problem</H2>
        <H2>Your task</H2>
        <Pre>
          <code className="language-java">{"int a = 1;\n"}</code>
        </Pre>
      </>
    );
  },
  diagramUrl: "data:image/svg+xml,",
  expectedOutput: "hi\n",
  starter: [
    { name: "Main.java", content: "// my main" },
    { name: "Order.java", content: "// my order" },
  ],
  solution: [
    { name: "Main.java", content: "// solved main" },
    { name: "Discount.java", content: "// solved discount" },
  ],
};
