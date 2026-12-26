public class BookshopReport extends DailyReport {

    @Override
    protected String shopName() {
        return "Bookshop";
    }

    @Override
    protected void printTasks(int totalInCents) {
        if (totalInCents > 5000) {
            System.out.println("Order new books");
        }
    }
}
