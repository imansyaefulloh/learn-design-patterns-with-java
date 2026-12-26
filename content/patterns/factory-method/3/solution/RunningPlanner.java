public class RunningPlanner extends WeekPlanner {

    public RunningPlanner() {
        super("Running week");
    }

    @Override
    protected Workout workoutFor(String day) {
        return switch (day) {
            case "Monday" -> new Workout("easy run", 30);
            case "Wednesday" -> new Workout("sprints", 25);
            default -> new Workout("long run", 70);
        };
    }
}
