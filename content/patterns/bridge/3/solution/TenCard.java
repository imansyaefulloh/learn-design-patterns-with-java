public class TenCard extends Ticket {

    public TenCard(Customer customer) {
        super(customer);
    }

    @Override
    protected String name() {
        return "Ten visits";
    }

    @Override
    protected int normalCents() {
        return 5000;
    }
}
