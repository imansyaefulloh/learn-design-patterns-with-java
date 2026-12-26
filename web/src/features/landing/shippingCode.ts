export type Version = "messy" | "strategy";
export type Change = "drone" | "express" | "price";
type Rule = "price" | "days" | "maxKg";
type WayId = "standard" | "express" | "drone";
type Way = { id: WayId; name: string } & Record<Rule, string>;
export type Line = {
  /** Stays the same when the line moves. */
  id: string;
  text: string;
  /** The way to ship that this line belongs to. */
  way?: WayId;
  /** Lines with a rule have a counterpart on the other side, with the same way and rule. */
  rule?: Rule;
};

/** What visitors can ask for, and what it takes on each side. */
export const changes: { id: Change; name: string; messy: string; strategy: string }[] = [
  { id: "drone", name: "Add drone delivery", messy: "3 methods edited", strategy: "1 class added, nothing else touched" },
  { id: "express", name: "Stop express", messy: "3 methods edited", strategy: "1 class deleted, nothing else touched" },
  { id: "price", name: "Raise a price", messy: "1 line edited", strategy: "1 line edited too. No pattern helps with every change." },
];

const standard: Way = { id: "standard", name: "Standard", price: "500 + 100 * kg", days: "5", maxKg: "30" };
const express: Way = { id: "express", name: "Express", price: "1200 + 250 * kg", days: "1", maxKg: "20" };
const drone: Way = { id: "drone", name: "Drone", price: "900 + 400 * kg", days: "0", maxKg: "2" };

function waysAfter(change: Change | undefined): Way[] {
  if (change === "drone") return [standard, express, drone];
  if (change === "express") return [standard];
  if (change === "price") return [{ ...standard, price: "600 + 100 * kg" }, express];
  return [standard, express];
}

const methods: { rule: Rule; messy: string; own: string }[] = [
  { rule: "price", messy: "price(String method, int kg)", own: "price(int kg)" },
  { rule: "days", messy: "days(String method)", own: "days()" },
  { rule: "maxKg", messy: "maxKg(String method)", own: "maxKg()" },
];

/** How many methods have to change on the messy side. The other side always needs one edit. */
export const editsFor = (change: Change) => (change === "price" ? 1 : methods.length);

function messy(change: Change | undefined, edits: number): Line[] {
  const bodies = methods.flatMap(({ rule, messy: head }, index): Line[] => [
    ...(index > 0 ? [{ id: `${rule}-space`, text: "" }] : []),
    { id: `${rule}-head`, text: `  static int ${head} {` },
    ...waysAfter(index < edits ? change : undefined).map((way) => ({
      id: `${way.id}-${rule}`,
      text: `    if (method.equals("${way.id}")) return ${way[rule]};`,
      way: way.id,
      rule,
    })),
    { id: `${rule}-throw`, text: "    throw new IllegalArgumentException(method);" },
    { id: `${rule}-end`, text: "  }" },
  ]);
  return [{ id: "head", text: "class Shipping {" }, ...bodies, { id: "end", text: "}" }];
}

function strategy(change: Change | undefined): Line[] {
  const classes = waysAfter(change).flatMap((way): Line[] => [
    { id: `${way.id}-space`, text: "" },
    { id: `${way.id}-head`, text: `class ${way.name} implements Shipping {`, way: way.id },
    ...methods.map(({ rule, own }) => ({ id: `${way.id}-${rule}`, text: `  public int ${own} { return ${way[rule]}; }`, way: way.id, rule })),
    { id: `${way.id}-end`, text: "}", way: way.id },
  ]);
  return [
    { id: "head", text: "interface Shipping {" },
    ...methods.map(({ rule, own }) => ({ id: `own-${rule}`, text: `  int ${own};` })),
    { id: "end", text: "}" },
    ...classes,
  ];
}

/** The code after a change. On the messy side, only the first few edits may have been made. */
export const codeOf = (version: Version, change?: Change, edits = Infinity) => (version === "messy" ? messy(change, edits) : strategy(change));

/** Which line on the left becomes which line on the right. */
export function ribbonsOf(change?: Change, edits = Infinity) {
  const right = codeOf("strategy", change);
  return codeOf("messy", change, edits).flatMap(({ id, way, rule }, from) => {
    const to = right.findIndex((line) => line.id === id);
    return way && rule && to >= 0 ? [{ id, way, from, to }] : [];
  });
}

/** Lines of the longer side at its longest, so nothing below has to move. */
export const LINES = Math.max(codeOf("messy", "drone").length, codeOf("strategy", "drone").length);
