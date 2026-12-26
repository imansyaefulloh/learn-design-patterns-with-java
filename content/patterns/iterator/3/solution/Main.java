public class Main {

    public static void main(String[] args) {
        Reports reports = new Reports(new TransactionHistory(new BankApi()));

        System.out.println("Total: " + reports.totalInCents() + " cents");
        System.out.println("First above 2000 cents: " + reports.firstShopAbove(2000));
    }
}
