import java.util.Optional;

/** Makes the old courier look like any other. All translation happens here. */
public class OldPostAdapter implements Courier {

    private final OldPostClient client;

    public OldPostAdapter(OldPostClient client) {
        this.client = client;
    }

    @Override
    public Optional<Quote> quote(int grams, int distanceKm) {
        String zone = distanceKm > 100 ? "FAR" : "NEAR";
        String[] parts = client.requestRate(grams / 1000.0, zone).split("\\|");
        if (!parts[0].equals("OK")) {
            return Optional.empty();
        }
        int cents = (int) Math.round(Double.parseDouble(parts[1]) * 100);
        return Optional.of(new Quote("OldPost", cents, Integer.parseInt(parts[2])));
    }
}
