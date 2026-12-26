public class DayTicket implements Ticket {

    @Override
    public String name() {
        return "Day ticket, adult";
    }

    @Override
    public int cents() {
        return 650;
    }
}
