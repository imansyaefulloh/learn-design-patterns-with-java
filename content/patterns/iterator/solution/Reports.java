public class Reports {

    private final Iterable<Transaction> transactions;

    public Reports(Iterable<Transaction> transactions) {
        this.transactions = transactions;
    }

    public int totalInCents() {
        int total = 0;
        for (Transaction transaction : transactions) {
            total += transaction.amountInCents();
        }
        return total;
    }

    public String firstShopAbove(int cents) {
        for (Transaction transaction : transactions) {
            if (transaction.amountInCents() > cents) {
                return transaction.shop();
            }
        }
        return "none";
    }
}
