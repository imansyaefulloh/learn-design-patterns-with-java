public class Main {

    public static void main(String[] args) {
        PizzaOrder first = new PizzaOrder("Order 1");
        first.show();
        first.cancel();

        PizzaOrder second = new PizzaOrder("Order 2");
        second.advance();
        second.show();
        second.cancel();
        second.advance();
        second.show();
        second.cancel();
    }
}
