public class Refund {

    private final ExchangeRates rates;

    public Refund(ExchangeRates rates) {
        this.rates = rates;
    }

    public void pay(int euro, String currency) {
        System.out.println("Refund: " + euro * rates.centsPerEuro(currency) + " cents (" + currency + ")");
    }
}
