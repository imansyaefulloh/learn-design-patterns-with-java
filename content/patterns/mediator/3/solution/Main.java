import java.util.Set;

public class Main {

    public static void main(String[] args) {
        ShiftPlanner planner = new ShiftPlanner();
        Nurse ella = new Nurse("Ella", Set.of("Monday"), planner);
        Nurse priya = new Nurse("Priya", Set.of("Tuesday"), planner);
        Nurse tomas = new Nurse("Tomas", Set.of("Friday", "Saturday", "Sunday"), planner);
        new Nurse("Dario", Set.of("Friday", "Saturday", "Sunday"), planner);

        ella.swap("Friday");
        priya.swap("Saturday");
        ella.swap("Sunday");
        tomas.swap("Wednesday");
    }
}
