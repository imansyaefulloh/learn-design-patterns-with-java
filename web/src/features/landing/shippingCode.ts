export type Version = "messy" | "strategy";
type Rule = "price" | "days" | "maxKg";
type Way = { id: "standard" | "express" | "drone"; name: string } & Record<Rule, string>;
/** A line that belongs to one way to ship. Only its rules have a key, which is the same on both sides. */
export type Line = { text: string; way?: Way["id"]; key?: string };

const known: Way[] = [
  { id: "standard", name: "Standard", price: "500 + 100 * kg", days: "5", maxKg: "30" },
  { id: "express", name: "Express", price: "1200 + 250 * kg", days: "1", maxKg: "20" },
];
const drone: Way = { id: "drone", name: "Drone", price: "900 + 400 * kg", days: "0", maxKg: "2" };
const waysOf = (withDrone: boolean) => (withDrone ? [...known, drone] : known);

const methods: { rule: Rule; messy: string; own: string }[] = [
  { rule: "price", messy: "price(String method, int kg)", own: "price(int kg)" },
  { rule: "days", messy: "days(String method)", own: "days()" },
  { rule: "maxKg", messy: "maxKg(String method)", own: "maxKg()" },
];

function messy(ways: Way[]): Line[] {
  const bodies = methods.flatMap(({ rule, messy: head }, index): Line[] => [
    ...(index > 0 ? [{ text: "" }] : []),
    { text: `  static int ${head} {` },
    ...ways.map((way) => ({ text: `    if (method.equals("${way.id}")) return ${way[rule]};`, way: way.id, key: `${way.id}-${rule}` })),
    { text: "    throw new IllegalArgumentException(method);" },
    { text: "  }" },
  ]);
  return [{ text: "class Shipping {" }, ...bodies, { text: "}" }];
}

function strategy(ways: Way[]): Line[] {
  const classes = ways.flatMap((way): Line[] => [
    { text: "" },
    { text: `class ${way.name} implements Shipping {`, way: way.id },
    ...methods.map(({ rule, own }) => ({ text: `  public int ${own} { return ${way[rule]}; }`, way: way.id, key: `${way.id}-${rule}` })),
    { text: "}", way: way.id },
  ]);
  return [{ text: "interface Shipping {" }, ...methods.map(({ own }) => ({ text: `  int ${own};` })), { text: "}" }, ...classes];
}

export const codeOf = (version: Version, withDrone: boolean) => (version === "messy" ? messy : strategy)(waysOf(withDrone));

/** Which line on the left becomes which line on the right. */
export function ribbonsOf(withDrone: boolean) {
  const right = codeOf("strategy", withDrone);
  return codeOf("messy", withDrone).flatMap(({ way, key }, from) =>
    way && key ? [{ way, key, from, to: right.findIndex((line) => line.key === key) }] : [],
  );
}

/** Lines of the longer side once drone delivery is there, so nothing below has to move. */
export const LINES = Math.max(codeOf("messy", true).length, codeOf("strategy", true).length);
