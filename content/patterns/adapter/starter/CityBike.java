public class CityBike {

    public Quote quote(int grams, int distanceKm) {
        return new Quote("CityBike", 300 + 10 * distanceKm, 1);
    }
}
