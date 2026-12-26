import java.util.List;

public class Reports {

    private final BankApi bank;

    public Reports(BankApi bank) {
        this.bank = bank;
    }

    public int totalInCents() {
        int total = 0;
        int page = 0;
        List<Transaction> transactions = bank.loadPage(page);
        while (!transactions.isEmpty()) {
            for (Transaction transaction : transactions) {
                total += transaction.amountInCents();
            }
            page++;
            transactions = bank.loadPage(page);
        }
        return total;
    }

    public String firstShopAbove(int cents) {
        int page = 0;
        List<Transaction> transactions = bank.loadPage(page);
        while (!transactions.isEmpty()) {
            for (Transaction transaction : transactions) {
                if (transaction.amountInCents() > cents) {
                    return transaction.shop();
                }
            }
            page++;
            transactions = bank.loadPage(page);
        }
        return "none";
    }
}
