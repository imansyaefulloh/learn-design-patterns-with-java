public class StrengthPlanner extends WeekPlanner {

    public StrengthPlanner() {
        super("Strength week");
    }

    @Override
    protected Workout workoutFor(String day) {
        return switch (day) {
            case "Monday" -> new Workout("legs", 45);
            case "Wednesday" -> new Workout("back", 40);
            default -> new Workout("full body", 60);
        };
    }
}
