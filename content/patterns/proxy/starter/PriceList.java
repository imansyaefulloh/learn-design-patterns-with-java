import java.util.HashMap;
import java.util.Map;

public class PriceList {

    private final BankRates bank;
    private final Map<String, Integer> knownRates = new HashMap<>();

    public PriceList(BankRates bank) {
        this.bank = bank;
    }

    public void print(String currency, int... euros) {
        for (int euro : euros) {
            // Remember rates, because the bank is slow.
            if (!knownRates.containsKey(currency)) {
                knownRates.put(currency, bank.centsPerEuro(currency));
            }
            int cents = euro * knownRates.get(currency);
            System.out.println(euro + " EUR = " + cents + " cents (" + currency + ")");
        }
    }
}
