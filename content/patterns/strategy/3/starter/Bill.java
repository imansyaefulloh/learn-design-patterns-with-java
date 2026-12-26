import java.util.List;

public class Bill {

    private final List<Order> orders;

    public Bill(List<Order> orders) {
        this.orders = orders;
    }

    public void print(boolean equally) {
        int total = orders.stream().mapToInt(Order::cents).sum();
        System.out.println("Bill: " + dollars(total));
        for (Order order : orders) {
            int share;
            if (equally) {
                share = total / orders.size();
            } else {
                share = order.cents();
            }
            System.out.println("  " + order.person() + " pays " + dollars(share));
        }
    }

    private String dollars(int cents) {
        return String.format("%d.%02d", cents / 100, cents % 100);
    }
}
