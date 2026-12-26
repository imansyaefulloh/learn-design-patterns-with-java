import { PatternCard } from "@/components/PatternCard";
import { availableSlugs } from "@/features/lesson/lessons";
import { categories, patterns, type Category } from "@/features/lesson/patterns";
import { isDone } from "@/features/progress/progressStore";

const headingColor: Record<Category, string> = {
  creational: "text-creational border-creational",
  structural: "text-structural border-structural",
  behavioral: "text-behavioral border-behavioral",
};

export function CatalogPage() {
  const done = new Set(patterns.map((pattern) => pattern.slug).filter(isDone));
  return (
    <main className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
      <title>Learn Design Patterns with Java</title>
      <meta
        name="description"
        content="Learn all 22 design patterns by fixing messy Java code in your browser. No sign-up."
      />
      <h1 className="max-w-3xl text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl">
        Learn design patterns by fixing messy Java
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
        Each lesson starts with code that works but is hard to change. Read what's wrong, improve it, and run it right
        here. You need to know classes and interfaces. You don't need an account.
      </p>
      <p className="mt-6 font-semibold">
        {done.size} of {patterns.length} done
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-8">
        {categories.map((category) => (
          <section key={category.id} aria-labelledby={category.id}>
            <h2 id={category.id} className={`border-b-2 pb-2 text-xl font-semibold ${headingColor[category.id]}`}>
              {category.title}
            </h2>
            <p className="mt-3 text-sm text-muted-foreground lg:min-h-10">{category.summary}</p>
            <ul className="mt-4 space-y-2">
              {patterns
                .filter((pattern) => pattern.category === category.id)
                .map((pattern) => (
                  <PatternCard
                    key={pattern.slug}
                    pattern={pattern}
                    available={availableSlugs.has(pattern.slug)}
                    done={done.has(pattern.slug)}
                  />
                ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
