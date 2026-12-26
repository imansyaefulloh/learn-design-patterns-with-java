import java.util.List;

/** The steps that every shop's report has in common, in a fixed order. */
public abstract class DailyReport {

    /** The template method. It is final, so no shop can skip a step. */
    public final void print(List<Integer> salesInCents) {
        System.out.println("=== " + shopName() + " ===");
        int total = salesInCents.stream().mapToInt(Integer::intValue).sum();
        System.out.println("Sales: " + salesInCents.size() + ", total: " + total + " cents");
        printTasks(total);
        System.out.println("Report finished");
    }

    protected abstract String shopName();

    /** Shops with something to do at the end of the day can override this. */
    protected void printTasks(int totalInCents) {
    }
}
