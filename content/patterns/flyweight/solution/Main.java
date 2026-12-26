import java.util.ArrayList;
import java.util.List;

public class Main {

    public static void main(String[] args) {
        List<Seat> seats = new ArrayList<>();
        for (int row = 1; row <= 100; row++) {
            for (int number = 1; number <= 500; number++) {
                seats.add(new Seat(row, number));
            }
        }

        long total = seats.stream().mapToLong(Seat::priceInCents).sum();
        System.out.println(seats.get(0).describe());
        System.out.println(seats.get(seats.size() - 1).describe());
        System.out.println("Value of all tickets: $" + total / 100);
        System.out.println("Seats: " + seats.size() + ", category objects: " + SeatCategory.created());
    }
}
