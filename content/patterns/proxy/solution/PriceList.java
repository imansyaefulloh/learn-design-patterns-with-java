public class PriceList {

    private final ExchangeRates rates;

    public PriceList(ExchangeRates rates) {
        this.rates = rates;
    }

    public void print(String currency, int... euros) {
        for (int euro : euros) {
            int cents = euro * rates.centsPerEuro(currency);
            System.out.println(euro + " EUR = " + cents + " cents (" + currency + ")");
        }
    }
}
