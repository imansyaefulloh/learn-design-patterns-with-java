import java.time.LocalDate;

public class Main {

    public static void main(String[] args) {
        Repeating practice = new Repeating(LocalDate.of(2027, 3, 1), 14);
        Calendar calendar = new Calendar(practice);

        System.out.println("Next three: " + calendar.nextThree());
        System.out.println("After the holidays: " + calendar.firstAfter(LocalDate.of(2027, 4, 10)));
        System.out.println("Dates calculated: " + practice.calculated());
    }
}
