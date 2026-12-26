public class DayTicket extends Ticket {

    public DayTicket(Customer customer) {
        super(customer);
    }

    @Override
    protected String name() {
        return "Day ticket";
    }

    @Override
    protected int normalCents() {
        return 650;
    }
}
