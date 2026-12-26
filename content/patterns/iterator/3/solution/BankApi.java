import java.util.List;

/** Returns transactions in pages of two, as many real services do. */
public class BankApi {

    private static final int PAGE_SIZE = 2;

    private final List<Transaction> all = List.of(
        new Transaction("Bakery", 450),
        new Transaction("Bookshop", 2300),
        new Transaction("Bakery", 380),
        new Transaction("Garage", 18000),
        new Transaction("Cinema", 1200));

    /** The first page is 0. A page after the end is empty. */
    public List<Transaction> loadPage(int page) {
        System.out.println("  (loading page " + page + ")");
        int from = Math.min(page * PAGE_SIZE, all.size());
        int to = Math.min(from + PAGE_SIZE, all.size());
        return all.subList(from, to);
    }
}
