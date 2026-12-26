import java.util.List;
import java.util.Optional;

public class QuoteFinder {

    private final List<Courier> couriers;

    public QuoteFinder(List<Courier> couriers) {
        this.couriers = couriers;
    }

    public List<Quote> findQuotes(int grams, int distanceKm) {
        return couriers.stream()
            .map(courier -> courier.quote(grams, distanceKm))
            .flatMap(Optional::stream)
            .toList();
    }
}
