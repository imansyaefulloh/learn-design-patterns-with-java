export type Problem = { name: string; /** Patterns that help, two at most and from one category, and when to use each. */ fits: { slug: string; when: string }[] };

/** What people notice first. Nobody searches for a pattern whose name they don't know. */
export const problems: Problem[] = [
  { name: "My if branches keep growing", fits: [{ slug: "strategy", when: "When somebody else chooses what to do." }, { slug: "state", when: "When the object moves on by itself." }] },
  { name: "Many classes need the same news", fits: [{ slug: "observer", when: "When news goes one way." }, { slug: "mediator", when: "When everyone reacts to everyone." }] },
  { name: "My constructor takes ten arguments", fits: [{ slug: "builder", when: "It gives every option a name, and you leave out what you don't need." }] },
  { name: "This library doesn't fit my code", fits: [{ slug: "adapter", when: "When it has the wrong methods." }, { slug: "facade", when: "When it has far too many methods." }] },
  { name: "Every combination is a new class", fits: [{ slug: "bridge", when: "When two things vary, such as shape and color." }, { slug: "decorator", when: "When extras add up." }] },
  { name: "Users want an undo button", fits: [{ slug: "command", when: "It remembers what was done." }, { slug: "memento", when: "It remembers how things were." }] },
];
