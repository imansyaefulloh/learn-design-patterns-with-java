import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<Ticket> tickets = List.of(
                new DayTicket(new Adult()),
                new DayTicket(new Student()),
                new TenCard(new Adult()),
                new TenCard(new Student()));

        tickets.forEach(Ticket::print);
    }
}
