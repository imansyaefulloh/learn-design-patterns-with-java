import java.util.Optional;

/** What our shop expects from any courier. */
public interface Courier {

    /** Empty if this courier can't deliver the parcel. */
    Optional<Quote> quote(int grams, int distanceKm);
}
