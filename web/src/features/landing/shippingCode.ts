export type Line = {
  /** Stays the same when the line moves. */
  id: string;
  text: string;
  /** New with drone delivery. */
  added?: boolean;
};

type Rule = "price" | "days" | "maxKg";
type Way = { id: string; name: string } & Record<Rule, string>;

const ways: Way[] = [
  { id: "standard", name: "Standard", price: "500 + 100 * kg", days: "5", maxKg: "30" },
  { id: "express", name: "Express", price: "1200 + 250 * kg", days: "1", maxKg: "20" },
];
const drone: Way = { id: "drone", name: "Drone", price: "900 + 400 * kg", days: "0", maxKg: "2" };

const methods: { rule: Rule; messy: string; own: string }[] = [
  { rule: "price", messy: "price(String method, int kg)", own: "price(int kg)" },
  { rule: "days", messy: "days(String method)", own: "days()" },
  { rule: "maxKg", messy: "maxKg(String method)", own: "maxKg()" },
];

/** How many methods drone delivery changes on the messy side. */
export const EDITS = methods.length;

/** Every method knows every way to ship. Only the first few may know drones already. */
export function messyCode(edits: number): Line[] {
  const branch = (way: Way, rule: Rule): Line => ({ id: `${way.id}-${rule}`, text: `    if (method.equals("${way.id}")) return ${way[rule]};` });
  const bodies = methods.flatMap(({ rule, messy }, index): Line[] => [
    ...(index > 0 ? [{ id: `${rule}-space`, text: "" }] : []),
    { id: `${rule}-head`, text: `  static int ${messy} {` },
    ...ways.map((way) => branch(way, rule)),
    ...(index < edits ? [{ ...branch(drone, rule), added: true }] : []),
    { id: `${rule}-throw`, text: "    throw new IllegalArgumentException(method);" },
    { id: `${rule}-end`, text: "  }" },
  ]);
  return [{ id: "head", text: "class Shipping {" }, ...bodies, { id: "end", text: "}" }];
}

/** Every way to ship is its own class. */
export function strategyCode(withDrone: boolean): Line[] {
  const classOf = (way: Way): Line[] => [
    { id: `${way.id}-head`, text: `class ${way.name} implements Shipping {` },
    ...methods.map(({ rule, own }) => ({ id: `${way.id}-${rule}`, text: `  public int ${own} { return ${way[rule]}; }` })),
    { id: `${way.id}-end`, text: "}" },
  ];
  const space = (way: Way): Line => ({ id: `${way.id}-space`, text: "" });
  return [
    { id: "head", text: "interface Shipping {" },
    ...methods.map(({ rule, own }) => ({ id: `own-${rule}`, text: `  int ${own};` })),
    { id: "end", text: "}" },
    ...ways.flatMap((way) => [space(way), ...classOf(way)]),
    ...(withDrone ? [space(drone), ...classOf(drone).map((line) => ({ ...line, added: true }))] : []),
  ];
}

/** Lines of the longer side at its longest, so nothing below has to move. */
export const LINES = Math.max(messyCode(EDITS).length, strategyCode(true).length);
