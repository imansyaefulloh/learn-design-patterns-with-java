import java.util.ArrayList;
import java.util.List;

public class QuoteFinder {

    private final CityBike cityBike = new CityBike();
    private final OldPostClient oldPost = new OldPostClient();

    public List<Quote> findQuotes(int grams, int distanceKm) {
        List<Quote> quotes = new ArrayList<>();
        quotes.add(cityBike.quote(grams, distanceKm));

        // The old courier wants kilograms and zones, and answers with text.
        String zone = distanceKm > 100 ? "FAR" : "NEAR";
        String answer = oldPost.requestRate(grams / 1000.0, zone);
        String[] parts = answer.split("\\|");
        if (parts[0].equals("OK")) {
            int cents = (int) Math.round(Double.parseDouble(parts[1]) * 100);
            quotes.add(new Quote("OldPost", cents, Integer.parseInt(parts[2])));
        }
        return quotes;
    }
}
