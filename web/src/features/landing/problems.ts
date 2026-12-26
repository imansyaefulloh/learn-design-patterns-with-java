export type Problem = { name: string; /** Patterns that help, two at most. */ fits: string[]; which: string };

/** What people notice first. Nobody searches for a pattern whose name they don't know. */
export const problems: Problem[] = [
  { name: "My if branches keep growing", fits: ["strategy", "state"], which: "Strategy when somebody else chooses what to do. State when the object moves on by itself." },
  { name: "Many classes need the same news", fits: ["observer", "mediator"], which: "Observer when news goes one way. Mediator when everyone reacts to everyone." },
  { name: "My constructor takes ten arguments", fits: ["builder"], which: "Builder gives every option a name, and you leave out what you don't need." },
  { name: "This library doesn't fit my code", fits: ["adapter", "facade"], which: "Adapter when it has the wrong methods. Facade when it has far too many." },
  { name: "Every combination is a new class", fits: ["bridge", "decorator"], which: "Bridge when two things vary, such as shape and color. Decorator when extras add up." },
  { name: "Users want an undo button", fits: ["command", "memento"], which: "Command remembers what was done. Memento remembers how things were." },
];
