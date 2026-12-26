import java.util.List;

public class Main {

    public static void main(String[] args) {
        Courier oldPost = new OldPostAdapter(new OldPostClient());
        QuoteFinder finder = new QuoteFinder(List.of(new CityBike(), oldPost));
        for (Quote quote : finder.findQuotes(3000, 120)) {
            System.out.println(quote.courier() + ": " + quote.priceInCents() + " cents, "
                + "days: " + quote.days());
        }
    }
}
