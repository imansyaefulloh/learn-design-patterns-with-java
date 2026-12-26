import java.util.Set;

public final class Nurse {

    private final String name;
    private final Set<String> freeDays;
    private final ShiftPlanner planner;

    public Nurse(String name, Set<String> freeDays, ShiftPlanner planner) {
        this.name = name;
        this.freeDays = freeDays;
        this.planner = planner;
        planner.add(this);
    }

    public String name() {
        return name;
    }

    public boolean canWork(String day) {
        return freeDays.contains(day);
    }

    public void swap(String day) {
        if (!planner.findReplacement(this, day)) {
            System.out.println(day + ": nobody can work for " + name);
        }
    }
}
