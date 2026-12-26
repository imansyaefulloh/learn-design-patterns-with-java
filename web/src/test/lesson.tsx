import type { ElementType } from "react";
import type { Lesson } from "@/features/lesson/lessons";

/** A tiny lesson for component tests. */
export const sampleLesson: Lesson = {
  id: "strategy",
  slug: "strategy",
  version: 1,
  // Like a compiled MDX file, it uses the components it is given.
  Explanation: ({ components = {} }) => {
    const { h2: H2 = "h2", pre: Pre = "pre", section: Section = "section", Hints = "div", Hint = "div", Diagram = "div" } = components as Record<string, ElementType | undefined>;
    return (
      <>
        <H2>Problem</H2>
        <Diagram alt="A calculator uses a rule." />
        <H2>Your task</H2>
        <Pre>
          <code className="language-java">{"int a = 1;\n"}</code>
        </Pre>
        <Hints>
          <Hint>
            <p>What differs between the rules?</p>
          </Hint>
          <Hint>
            <p>Give each rule a class.</p>
          </Hint>
        </Hints>
        <Section>
          <H2>What changed</H2>
          <p>Each rule has its own class.</p>
        </Section>
        <H2>When to use it, and when not to</H2>
        <p>Use it when rules vary.</p>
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
