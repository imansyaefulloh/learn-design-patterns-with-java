import java.util.List;

public class BakeryReport {

    public void print(List<Integer> salesInCents) {
        System.out.println("=== Bakery ===");
        int total = 0;
        for (int sale : salesInCents) {
            total += sale;
        }
        System.out.println("Sales: " + salesInCents.size() + ", total: " + total + " cents");
        System.out.println("Give unsold bread to the food bank");
        System.out.println("Report finished");
    }
}
