import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/** Keeps orders until the kitchen is ready for them. */
public class OrderQueue {

    private final List<KitchenOrder> orders = new ArrayList<>();

    public void add(KitchenOrder order) {
        orders.add(order);
    }

    /** Returns false if the order isn't waiting anymore. */
    public boolean cancel(KitchenOrder order) {
        return orders.remove(order);
    }

    public void cookAll() {
        // false comes before true, so orders that can wait move to the end.
        orders.sort(Comparator.comparing(KitchenOrder::canWait));
        orders.forEach(KitchenOrder::prepare);
        orders.clear();
    }
}
