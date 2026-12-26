public class DayTicket extends Ticket {

    public DayTicket(Visitor visitor) {
        super(visitor);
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
