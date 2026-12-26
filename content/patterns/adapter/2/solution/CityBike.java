import java.util.Optional;

public class CityBike implements Courier {

    @Override
    public Optional<Quote> quote(int grams, int distanceKm) {
        return Optional.of(new Quote("CityBike", 300 + 10 * distanceKm, 1));
    }
}
