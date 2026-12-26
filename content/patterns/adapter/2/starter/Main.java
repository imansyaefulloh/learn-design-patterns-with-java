public class Main {

    public static void main(String[] args) {
        QuoteFinder finder = new QuoteFinder();
        for (Quote quote : finder.findQuotes(3000, 120)) {
            System.out.println(quote.courier() + ": " + quote.priceInCents() + " cents, "
                + "days: " + quote.days());
        }
    }
}
