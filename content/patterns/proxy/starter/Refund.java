public class Refund {

    private final BankRates bank;

    public Refund(BankRates bank) {
        this.bank = bank;
    }

    public void pay(int euro, String currency) {
        System.out.println("Refund: " + euro * bank.centsPerEuro(currency) + " cents (" + currency + ")");
    }
}
