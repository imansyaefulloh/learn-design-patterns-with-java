export type Version = "messy" | "clean";

/** Both programs print the same. Only how easy they are to change is different. */
export const demo: Record<Version, { label: string; note: string; code: string }> = {
  messy: {
    label: "Messy",
    note: "One method knows every way to ship. To add one, you have to edit it again.",
    code: `public class Main {
    static int price(String method, int kg) {
        if (method.equals("standard")) {
            return 500 + 100 * kg;
        } else if (method.equals("express")) {
            return 1200 + 250 * kg;
        } else if (method.equals("pickup")) {
            return 0;
        }
        throw new IllegalArgumentException(method);
    }

    public static void main(String[] args) {
        System.out.println("Standard: " + price("standard", 2));
        System.out.println("Express: " + price("express", 2));
    }
}
`,
  },
  clean: {
    label: "With Strategy",
    note: "Each way to ship stands alone. Add one without touching the others.",
    code: `interface Shipping {
    int price(int kg);
}

public class Main {
    static final Shipping STANDARD = kg -> 500 + 100 * kg;
    static final Shipping EXPRESS = kg -> 1200 + 250 * kg;
    static final Shipping PICKUP = kg -> 0;

    public static void main(String[] args) {
        System.out.println("Standard: " + STANDARD.price(2));
        System.out.println("Express: " + EXPRESS.price(2));
    }
}
`,
  },
};
