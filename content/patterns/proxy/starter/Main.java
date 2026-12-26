public class Main {

    public static void main(String[] args) {
        BankRates bank = new BankRates();

        new PriceList(bank).print("USD", 10, 20, 50);
        new Refund(bank).pay(20, "USD");
        new Refund(bank).pay(50, "USD");
        System.out.println("Calls to the bank: " + bank.calls());
    }
}
