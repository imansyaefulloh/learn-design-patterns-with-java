export type Category = "creational" | "structural" | "behavioral";

export type Pattern = {
  slug: string;
  title: string;
  category: Category;
  summary: string;
};

export const categories: { id: Category; title: string; summary: string }[] = [
  { id: "creational", title: "Creational", summary: "Ways to create objects without tying your code to exact classes." },
  { id: "structural", title: "Structural", summary: "Ways to fit classes and objects together into larger parts." },
  { id: "behavioral", title: "Behavioral", summary: "Ways for objects to share work and talk to each other." },
];

/** Every pattern, in the suggested order within its category. */
export const patterns: Pattern[] = [
  { slug: "factory-method", title: "Factory Method", category: "creational", summary: "Let subclasses decide which object to create." },
  { slug: "abstract-factory", title: "Abstract Factory", category: "creational", summary: "Create sets of related objects that always match." },
  { slug: "builder", title: "Builder", category: "creational", summary: "Build an object with many options one readable step at a time." },
  { slug: "prototype", title: "Prototype", category: "creational", summary: "Make new objects by copying one that already exists." },
  { slug: "singleton", title: "Singleton", category: "creational", summary: "Allow only one instance of a class, and know what that costs." },
  { slug: "adapter", title: "Adapter", category: "structural", summary: "Make a class with the wrong interface fit the code you have." },
  { slug: "bridge", title: "Bridge", category: "structural", summary: "Split two things that vary separately, so they stop multiplying." },
  { slug: "composite", title: "Composite", category: "structural", summary: "Treat single items and groups of items in the same way." },
  { slug: "decorator", title: "Decorator", category: "structural", summary: "Add optional behavior by wrapping an object." },
  { slug: "facade", title: "Facade", category: "structural", summary: "Put one simple entry point in front of a complicated system." },
  { slug: "flyweight", title: "Flyweight", category: "structural", summary: "Share common data between thousands of similar objects." },
  { slug: "proxy", title: "Proxy", category: "structural", summary: "Control access to an object with a stand-in that looks the same." },
  { slug: "strategy", title: "Strategy", category: "behavioral", summary: "Swap one way of doing a job for another without touching its user." },
  { slug: "observer", title: "Observer", category: "behavioral", summary: "Tell interested objects when something changes." },
  { slug: "state", title: "State", category: "behavioral", summary: "Let an object behave differently depending on its current state." },
  { slug: "template-method", title: "Template Method", category: "behavioral", summary: "Fix the order of the steps, and let subclasses fill some of them in." },
  { slug: "command", title: "Command", category: "behavioral", summary: "Turn a request into an object you can store, run and undo." },
  { slug: "chain-of-responsibility", title: "Chain of Responsibility", category: "behavioral", summary: "Pass a request along until something can handle it." },
  { slug: "iterator", title: "Iterator", category: "behavioral", summary: "Walk through a collection without knowing how it is stored." },
  { slug: "mediator", title: "Mediator", category: "behavioral", summary: "Let objects talk through one coordinator, not to each other." },
  { slug: "memento", title: "Memento", category: "behavioral", summary: "Save an object's state and restore it later, without exposing it." },
  { slug: "visitor", title: "Visitor", category: "behavioral", summary: "Add new operations to a set of classes without changing them." },
];

export function findPattern(slug: string | undefined): Pattern | undefined {
  return patterns.find((pattern) => pattern.slug === slug);
}

/** The available lessons just before and after this one. */
export function neighbors(slug: string, available: ReadonlySet<string>): { previous?: Pattern; next?: Pattern } {
  const open = patterns.filter((pattern) => available.has(pattern.slug));
  const index = open.findIndex((pattern) => pattern.slug === slug);
  return { previous: open[index - 1], next: open[index + 1] };
}
