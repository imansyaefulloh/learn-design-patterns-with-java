public class Waiter {

    private final Cook cook;

    public Waiter(Cook cook) {
        this.cook = cook;
    }

    public void orderDish(String dish, int table) {
        cook.cookDish(dish, table);
    }

    public void orderDessert(String dessert, int table) {
        cook.makeDessert(dessert, table);
    }

    public void cancelDish(String dish, int table) {
        System.out.println("Sorry, the " + dish + " for table " + table + " is already cooked");
    }
}
