import java.util.HashMap;
import java.util.Map;

/** Stands in for another source of rates, and asks it only once for each currency. */
public class RememberedRates implements ExchangeRates {

    private final ExchangeRates source;
    private final Map<String, Integer> known = new HashMap<>();

    public RememberedRates(ExchangeRates source) {
        this.source = source;
    }

    @Override
    public int centsPerEuro(String currency) {
        return known.computeIfAbsent(currency, source::centsPerEuro);
    }
}
