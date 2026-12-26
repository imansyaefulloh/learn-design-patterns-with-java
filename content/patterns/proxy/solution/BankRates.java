/** Asks the bank for exchange rates. Every call takes time and costs money. */
public class BankRates implements ExchangeRates {

    private int calls = 0;

    @Override
    public int centsPerEuro(String currency) {
        calls++;
        System.out.println("  (asking the bank for " + currency + ")");
        return switch (currency) {
            case "USD" -> 110;
            case "CAD" -> 150;
            default -> throw new IllegalArgumentException("Unknown currency: " + currency);
        };
    }

    public int calls() {
        return calls;
    }
}
