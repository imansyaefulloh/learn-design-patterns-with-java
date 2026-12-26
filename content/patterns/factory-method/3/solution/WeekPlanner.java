import java.util.List;

/** Prints a week. Subclasses decide what to do on each day. */
public abstract class WeekPlanner {

    private static final List<String> DAYS = List.of("Monday", "Wednesday", "Saturday");

    private final String title;

    protected WeekPlanner(String title) {
        this.title = title;
    }

    protected abstract Workout workoutFor(String day);

    public void print() {
        System.out.println(title);

        int total = 0;
        for (String day : DAYS) {
            Workout workout = workoutFor(day);
            System.out.println("  " + day + ": " + workout.name() + ", " + workout.minutes() + " min");
            total += workout.minutes();
        }
        System.out.println("  Total: " + total + " min");
    }
}
