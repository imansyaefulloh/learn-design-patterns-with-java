import java.util.List;

public class WeekPlanner {

    private static final List<String> DAYS = List.of("Monday", "Wednesday", "Saturday");

    private final String sport;

    public WeekPlanner(String sport) {
        this.sport = sport;
    }

    public void print() {
        if (sport.equals("running")) {
            System.out.println("Running week");
        } else {
            System.out.println("Strength week");
        }

        int total = 0;
        for (String day : DAYS) {
            Workout workout;
            if (sport.equals("running")) {
                workout = switch (day) {
                    case "Monday" -> new Workout("easy run", 30);
                    case "Wednesday" -> new Workout("sprints", 25);
                    default -> new Workout("long run", 70);
                };
            } else {
                workout = switch (day) {
                    case "Monday" -> new Workout("legs", 45);
                    case "Wednesday" -> new Workout("back", 40);
                    default -> new Workout("full body", 60);
                };
            }
            System.out.println("  " + day + ": " + workout.name() + ", " + workout.minutes() + " min");
            total += workout.minutes();
        }
        System.out.println("  Total: " + total + " min");
    }
}
