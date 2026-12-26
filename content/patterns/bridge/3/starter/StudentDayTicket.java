public class StudentDayTicket extends DayTicket {

    @Override
    public String name() {
        return "Day ticket, student";
    }

    @Override
    public int cents() {
        return super.cents() / 2;
    }
}
