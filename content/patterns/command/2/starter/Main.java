public class Main {

    public static void main(String[] args) {
        Waiter waiter = new Waiter(new Cook());

        waiter.orderDish("steak", 4);
        waiter.orderDessert("ice cream", 4);
        waiter.orderDish("soup", 7);
        waiter.cancelDish("steak", 4);
    }
}
