public class TenCard extends Ticket {

    public TenCard(Visitor visitor) {
        super(visitor);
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
