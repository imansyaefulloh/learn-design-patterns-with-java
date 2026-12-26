public class Main {

    public static void main(String[] args) {
        FlightSearch simple = FlightSearch.between("Jakarta", "Tokyo").build();

        FlightSearch family = FlightSearch.between("Lisbon", "Oslo")
            .adults(2)
            .children(1)
            .withCheckedBag()
            .maxPrice(400)
            .build();

        FlightSearch cheap = FlightSearch.between("Lima", "Quito").maxPrice(150).build();

        System.out.println(simple.describe());
        System.out.println(family.describe());
        System.out.println(cheap.describe());
    }
}
