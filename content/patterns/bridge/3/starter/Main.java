import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<Ticket> tickets = List.of(
                new DayTicket(), new StudentDayTicket(), new TenCard(), new StudentTenCard());

        for (Ticket ticket : tickets) {
            int cents = ticket.cents();
            System.out.printf("%s: $%d.%02d%n", ticket.name(), cents / 100, cents % 100);
        }
    }
}
