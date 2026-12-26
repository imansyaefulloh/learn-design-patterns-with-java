import java.util.ArrayList;
import java.util.List;

public class EqualSplit implements Split {

    @Override
    public List<Integer> shares(List<Order> orders) {
        int total = orders.stream().mapToInt(Order::cents).sum();
        int share = total / orders.size();
        int leftover = total % orders.size();

        List<Integer> shares = new ArrayList<>();
        for (int i = 0; i < orders.size(); i++) {
            // The first people pay one cent more until nothing is left over.
            shares.add(i < leftover ? share + 1 : share);
        }
        return shares;
    }
}
