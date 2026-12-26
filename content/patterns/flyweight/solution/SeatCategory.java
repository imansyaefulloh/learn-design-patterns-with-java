/** How a seat looks on the map, and what it costs. Shared by many seats, so it can never change. */
public class SeatCategory {

    private static int created = 0;

    private final String name;
    private final int priceInCents;
    private final String color;
    private final String description;

    public SeatCategory(String name, int priceInCents, String color, String description) {
        this.name = name;
        this.priceInCents = priceInCents;
        this.color = color;
        this.description = description;
        created++;
    }

    public int priceInCents() {
        return priceInCents;
    }

    public String label() {
        return name + ", " + color + ", " + description;
    }

    /** Only here so that you can see what happens. */
    public static int created() {
        return created;
    }
}
