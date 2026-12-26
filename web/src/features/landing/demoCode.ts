import type { SourceFile } from "@/features/lesson/lessons";

export type Line = { text: string; added: boolean };
export type Version = "messy" | "strategy";

// Lines that start with "+" only exist once drone delivery was requested.
const shown: Record<Version, string> = {
  messy: `class Shipping {
    static int price(String method, int kg) {
        if (method.equals("standard")) return 500 + 100 * kg;
        if (method.equals("express")) return 1200 + 250 * kg;
+        if (method.equals("drone")) return 900 + 400 * kg;
        throw new IllegalArgumentException(method);
    }

    static int days(String method) {
        if (method.equals("standard")) return 5;
        if (method.equals("express")) return 1;
+        if (method.equals("drone")) return 0;
        throw new IllegalArgumentException(method);
    }
}`,
  strategy: `interface Shipping {
    int price(int kg);
    int days();
}

class Standard implements Shipping {
    public int price(int kg) { return 500 + 100 * kg; }
    public int days() { return 5; }
}

class Express implements Shipping {
    public int price(int kg) { return 1200 + 250 * kg; }
    public int days() { return 1; }
}
+
+class Drone implements Shipping {
+    public int price(int kg) { return 900 + 400 * kg; }
+    public int days() { return 0; }
+}`,
};

const main: Record<Version, (withDrone: boolean) => string> = {
  messy: (withDrone) => `public class Main {
    public static void main(String[] args) {
        for (String method : new String[] {"standard", "express"${withDrone ? ', "drone"' : ""}}) {
            System.out.println(method + ": " + Shipping.price(method, 2) + " cents, days: " + Shipping.days(method));
        }
    }
}
`,
  strategy: (withDrone) => `public class Main {
    public static void main(String[] args) {
        for (Shipping method : new Shipping[] {new Standard(), new Express()${withDrone ? ", new Drone()" : ""}}) {
            String name = method.getClass().getSimpleName().toLowerCase();
            System.out.println(name + ": " + method.price(2) + " cents, days: " + method.days());
        }
    }
}
`,
};

export function linesOf(version: Version, withDrone: boolean): Line[] {
  return shown[version]
    .split("\n")
    .map((line) => ({ text: line.replace(/^\+/, ""), added: line.startsWith("+") }))
    .filter(({ added }) => withDrone || !added);
}

/** A complete program. Both versions print the same. */
export function programOf(version: Version, withDrone: boolean): SourceFile[] {
  return [
    { name: "Main.java", content: main[version](withDrone) },
    { name: "Shipping.java", content: linesOf(version, withDrone).map(({ text }) => `${text}\n`).join("") },
  ];
}
