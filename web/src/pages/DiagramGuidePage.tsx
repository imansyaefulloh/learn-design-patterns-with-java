import type { ReactNode } from "react";
import { Link } from "react-router";
import { JavaCode } from "@/components/JavaCode";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemedImage } from "@/components/ThemedImage";
import classDark from "../../../content/guide/class-dark.svg?url";
import classUrl from "../../../content/guide/class.svg?url";
import extendsDark from "../../../content/guide/extends-dark.svg?url";
import extendsUrl from "../../../content/guide/extends.svg?url";
import implementsDark from "../../../content/guide/implements-dark.svg?url";
import implementsUrl from "../../../content/guide/implements.svg?url";
import kindsDark from "../../../content/guide/kinds-dark.svg?url";
import kindsUrl from "../../../content/guide/kinds.svg?url";
import usesDark from "../../../content/guide/uses-dark.svg?url";
import usesUrl from "../../../content/guide/uses.svg?url";
import wholeDark from "../../../content/patterns/factory-method/diagram-dark.svg?url";
import wholeUrl from "../../../content/patterns/factory-method/diagram.svg?url";

const symbols: { name: string; url: string; dark: string; alt: string; text: ReactNode; code: string }[] = [
  {
    name: "A class",
    url: classUrl,
    dark: classDark,
    alt: "A plain box. The name Parcel is at the top. Below a line: weight: int, and price().",
    text: (
      <>
        A plain box is a class, with its name at the top. Below the line are its most important fields and methods.
        Methods have parentheses. A field shows its type after a colon, so <Code>weight: int</Code> is what Java calls{" "}
        <Code>int weight</Code>. Many boxes leave out details that don't matter for the pattern. Now and then, one box stands for several similar
        classes, such as “Kinds of alert”, and lists their names.
      </>
    ),
    code: `class Parcel {
    private int weight;

    int price() {
        return weight * 2;
    }
}`,
  },
  {
    name: "An interface or abstract class",
    url: kindsUrl,
    dark: kindsDark,
    alt: "Two blue boxes. One says interface above the name Shape, the other says abstract above the name Report.",
    text: "A blue box is a type you can't create an object of directly. The small word above the name says which kind it is. Other classes fill in what's missing.",
    code: `interface Shape {
    double area();
}

abstract class Report {
    void print() {
        System.out.println(title());
    }

    abstract String title();
}`,
  },
  {
    name: "Extends",
    url: extendsUrl,
    dark: extendsDark,
    alt: "A solid line with an empty triangle at its end leads from SalesReport up to Report.",
    text: "A solid line with an empty triangle means “extends”. Follow the line from the class to the triangle and read: SalesReport extends Report. The triangle always touches the more general type.",
    code: `class SalesReport extends Report {
    @Override
    String title() {
        return "Sales";
    }
}`,
  },
  {
    name: "Implements",
    url: implementsUrl,
    dark: implementsDark,
    alt: "A dashed line with an empty triangle at its end leads from Circle up to Shape.",
    text: "The same triangle on a dashed line means “implements”. Read: Circle implements Shape. If you mix up the two lines, look at the box: a class can only implement an interface.",
    code: `record Circle(double radius) implements Shape {
    @Override
    public double area() {
        return Math.PI * radius * radius;
    }
}`,
  },
  {
    name: "Uses",
    url: usesUrl,
    dark: usesDark,
    alt: "A solid line with an open arrow at its end leads from Office down to Printer. Its label says: uses.",
    text: "An open arrow means that one class knows the other and works with it. Often it has a field of that type, as here. It can also create the object, or get it as a parameter. If the arrow has a word next to it, such as “creates”, it says what happens.",
    code: `class Office {
    private final Printer printer;

    Office(Printer printer) {
        this.printer = printer;
    }

    void close() {
        printer.print("Good night!");
    }
}`,
  },
];

const line = "stroke-current fill-none stroke-[1.5]";
const elsewhere: { name: string; picture: ReactNode; meaning: string }[] = [
  {
    name: "Filled diamond",
    picture: <Symbol><path d="M24 12H78" className={line} /><path d="M2 12L13 6L24 12L13 18Z" className="fill-current" /></Symbol>,
    meaning: "The class at the diamond owns the other one. The part doesn't live on without it, like a room in a house.",
  },
  {
    name: "Empty diamond",
    picture: <Symbol><path d="M24 12H78M2 12L13 6L24 12L13 18Z" className={line} /></Symbol>,
    meaning: "The class at the diamond has the other one, but the part can exist by itself, like a player in a team.",
  },
  {
    name: "Dashed line with an open arrow",
    picture: <Symbol><path d="M2 12H76" strokeDasharray="5 4" className={line} /><path d="M68 6L77 12L68 18" className={line} /></Symbol>,
    meaning: "Uses it only briefly, for example as a parameter. Our diagrams draw every kind of use as a solid line.",
  },
  { name: "+ and −", picture: <Sign>+ −</Sign>, meaning: "Before a field or method: + is public, − is private, and # is protected." },
  { name: "1 and *", picture: <Sign>1 *</Sign>, meaning: "At the end of a line: how many objects there are. * means any number, 1 means exactly one." },
];

function Symbol({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 80 24" aria-hidden className="h-6 w-20">{children}</svg>;
}

function Sign({ children }: { children: string }) {
  return <span aria-hidden className="block w-20 text-center font-mono text-lg">{children}</span>;
}

function Code({ children }: { children: string }) {
  return <code className="rounded-sm bg-muted px-1 py-0.5 text-[0.88em] text-foreground">{children}</code>;
}

const heading = "text-2xl font-semibold tracking-tight";
const picture = "flex items-center justify-center rounded-lg border bg-card p-4 dark:bg-background";

/** Explains the symbols of the class diagrams in the lessons. */
export function DiagramGuidePage() {
  return (
    <>
      <title>How to read the diagrams | Learn Design Patterns with Java</title>
      <meta name="description" content="What the boxes, lines and arrows in UML class diagrams mean, each with a small Java example." />
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="text-4xl font-semibold tracking-tight text-balance">How to read the diagrams</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Each lesson has a class diagram, drawn in a simple form of UML. Boxes are classes and interfaces. Lines show how
          they're connected. These five symbols are all you need.
        </p>

        {symbols.map(({ name, url, dark, alt, text, code }, index) => (
          <section key={name} aria-labelledby={`symbol-${index}`} className="mt-10 border-t pt-8">
            <h2 id={`symbol-${index}`} className={heading}>{name}</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">{text}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <div className={picture}><ThemedImage src={url} dark={dark} alt={alt} className="max-w-full" /></div>
              <pre tabIndex={0} className="code-area overflow-x-auto rounded-lg bg-editor p-5 font-mono text-[13px] leading-[1.6] text-on-dark dark-area">
                <JavaCode code={code} />
              </pre>
            </div>
          </section>
        ))}

        <section aria-labelledby="whole" className="mt-10 border-t pt-8">
          <h2 id="whole" className={heading}>Reading a whole diagram</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
            This one is from the{" "}
            <Link to="/patterns/factory-method" className="font-medium text-foreground underline underline-offset-4">Factory Method lesson</Link>.
            Start with the blue boxes, because they show the plan. Then follow the lines.
          </p>
          <div className={`mt-5 ${picture}`}>
            <ThemedImage
              src={wholeUrl}
              dark={wholeDark}
              alt="ImportJob uses ContactParser. CsvImportJob extends ImportJob and creates CsvParser. CsvParser implements ContactParser."
              className="w-full max-w-xl"
            />
          </div>
          <ol className="mt-5 max-w-2xl list-decimal space-y-2 pl-5 leading-relaxed">
            <li>The blue boxes: <Code>ImportJob</Code> is an abstract class, and <Code>ContactParser</Code> is an interface.</li>
            <li>The open arrow at the top: an <Code>ImportJob</Code> uses a <Code>ContactParser</Code>. It doesn't know which one.</li>
            <li>The triangles: <Code>CsvImportJob</Code> extends <Code>ImportJob</Code>, and <Code>CsvParser</Code> implements <Code>ContactParser</Code>.</li>
            <li>The arrow at the bottom: <Code>CsvImportJob</Code> creates a <Code>CsvParser</Code>. So this class decides which parser is used.</li>
          </ol>
        </section>

        <section aria-labelledby="elsewhere" className="mt-10 border-t pt-8">
          <h2 id="elsewhere" className={heading}>Symbols you'll see elsewhere</h2>
          <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
            Our diagrams don't use these, but books and other websites do.
          </p>
          <table aria-labelledby="elsewhere" className="mt-5 w-full text-left">
            <thead className="sr-only">
              <tr><th scope="col">Symbol</th><th scope="col">Meaning</th></tr>
            </thead>
            <tbody className="divide-y border-y">
              {elsewhere.map(({ name, picture, meaning }) => (
                <tr key={name} className="align-top max-sm:block max-sm:py-3">
                  <th scope="row" className="py-3 pr-6 font-medium max-sm:block max-sm:py-0 sm:w-72">
                    <span className="flex items-center gap-4"><span className="shrink-0">{picture}</span>{name}</span>
                  </th>
                  <td className="py-3 leading-relaxed text-muted-foreground max-sm:block max-sm:pt-1 max-sm:pb-0">{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}
