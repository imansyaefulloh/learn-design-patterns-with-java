import java.util.List;

public class Bill {

    private final List<Order> orders;

    public Bill(List<Order> orders) {
        this.orders = orders;
    }

    public void print(Split split) {
        int total = orders.stream().mapToInt(Order::cents).sum();
        List<Integer> shares = split.shares(orders);

        System.out.println("Bill: " + dollars(total));
        for (int i = 0; i < orders.size(); i++) {
            System.out.println("  " + orders.get(i).person() + " pays " + dollars(shares.get(i)));
        }
    }

    private String dollars(int cents) {
        return String.format("%d.%02d", cents / 100, cents % 100);
    }
}
