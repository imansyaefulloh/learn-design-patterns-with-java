public class Main {

    public static void main(String[] args) {
        BankRates bank = new BankRates();
        ExchangeRates rates = new RememberedRates(bank);

        new PriceList(rates).print("USD", 10, 20, 50);
        new Refund(rates).pay(20, "USD");
        new Refund(rates).pay(50, "USD");
        System.out.println("Calls to the bank: " + bank.calls());
    }
}
