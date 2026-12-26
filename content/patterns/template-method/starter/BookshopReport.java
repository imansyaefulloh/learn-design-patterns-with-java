import java.util.List;

public class BookshopReport {

    public void print(List<Integer> salesInCents) {
        System.out.println("=== Bookshop ===");
        int total = 0;
        for (int sale : salesInCents) {
            total += sale;
        }
        System.out.println("Sales: " + salesInCents.size() + ", total: " + total + " cents");
        if (total > 5000) {
            System.out.println("Order new books");
        }
        System.out.println("Report finished");
    }
}
