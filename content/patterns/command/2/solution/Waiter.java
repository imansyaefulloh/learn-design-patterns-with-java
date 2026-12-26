public class Waiter {

    private final Cook cook;
    private final OrderQueue queue;

    public Waiter(Cook cook, OrderQueue queue) {
        this.cook = cook;
        this.queue = queue;
    }

    public void orderDish(String dish, int table) {
        queue.add(new CookDish(cook, dish, table));
    }

    public void orderDessert(String dessert, int table) {
        queue.add(new MakeDessert(cook, dessert, table));
    }

    public void cancelDish(String dish, int table) {
        boolean cancelled = queue.cancel(new CookDish(cook, dish, table));
        String answer = cancelled ? " is cancelled" : " is already cooked";
        System.out.println("The " + dish + " for table " + table + answer);
    }
}
