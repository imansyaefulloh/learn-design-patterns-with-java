import java.util.List;

public class SplitByOrder implements Split {

    @Override
    public List<Integer> shares(List<Order> orders) {
        return orders.stream().map(Order::cents).toList();
    }
}
