import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<Exhibit> exhibits = List.of(
            new Painting("Winter Harbor", 120),
            new Statue("The Reader", 800),
            new Statue("Small Fox", 40));

        int total = 0;
        for (Exhibit exhibit : exhibits) {
            total += exhibit.valueInDollars();
        }
        System.out.println("Insurance value: $" + total);

        for (Exhibit exhibit : exhibits) {
            System.out.println(exhibit.name() + ": " + exhibit.careTask());
        }
    }
}
