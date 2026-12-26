public class Main {

    public static void main(String[] args) {
        Cook cook = new Cook();
        OrderQueue queue = new OrderQueue();
        Waiter waiter = new Waiter(cook, queue);

        waiter.orderDish("steak", 4);
        waiter.orderDessert("ice cream", 4);
        waiter.orderDish("soup", 7);
        waiter.cancelDish("steak", 4);

        queue.cookAll();
    }
}
