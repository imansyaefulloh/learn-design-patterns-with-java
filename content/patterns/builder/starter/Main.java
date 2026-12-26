public class Main {

    public static void main(String[] args) {
        FlightSearch simple = new FlightSearch("Jakarta", "Tokyo");

        // Quick: which of these is "direct only", and which is "checked bag"?
        FlightSearch family = new FlightSearch("Lisbon", "Oslo", 2, 1, false, true, 400);

        // Only a price limit, but every other value has to be filled in as well.
        FlightSearch cheap = new FlightSearch("Lima", "Quito", 1, 0, false, false, 150);

        System.out.println(simple.describe());
        System.out.println(family.describe());
        System.out.println(cheap.describe());
    }
}
