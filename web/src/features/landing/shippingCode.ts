/** Every method asks which way it is. Lines that drones need move to their own class, when it returns the same. */
export const messy: { text: string; moves?: string }[] = [
  { text: "class Shipping {" },
  { text: "  int price(String way, int kg) {" },
  { text: '    if (way.equals("express"))' },
  { text: "      return 1200 + 250 * kg;" },
  { text: '    if (way.equals("drone"))', moves: "return 900 + 400 * kg;" },
  { text: "      return 900 + 400 * kg;", moves: "return 900 + 400 * kg;" },
  { text: "    return 500 + 100 * kg;" },
  { text: "  }" },
  { text: "" },
  { text: "  int days(String way) {" },
  { text: '    if (way.equals("express"))' },
  { text: "      return 1;" },
  { text: '    if (way.equals("drone"))', moves: "return 0;" },
  { text: "      return 0;", moves: "return 0;" },
  { text: "    return 5;" },
  { text: "  }" },
  { text: "}" },
];

/** With Strategy, every way to ship is a class of its own. These are there from the start. */
export const given = `interface Shipping { int price(int kg); int days(); }

class Standard implements Shipping {
  public int price(int kg) { return 500 + 100 * kg; }
  public int days() { return 5; }
}

class Express implements Shipping {
  public int price(int kg) { return 1200 + 250 * kg; }
  public int days() { return 1; }
}`;

/** And this one is typed. */
export const fixTyped = `class Drone implements Shipping {
  public int price(int kg) { return 900 + 400 * kg; }
  public int days() { return 0; }
}`;

/** What both versions print for a parcel of 3 kg. */
export const output = ["Standard: 800 cents, days: 5", "Express: 1950 cents, days: 1", "Drone: 2100 cents, days: 0"];
