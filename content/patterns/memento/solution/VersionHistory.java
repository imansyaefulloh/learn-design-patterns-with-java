import java.util.ArrayDeque;
import java.util.Deque;

/** Decides when to save and when to go back. Never sees what a version contains. */
public class VersionHistory {

    private final BudgetPlan plan;
    private final Deque<BudgetPlan.Version> versions = new ArrayDeque<>();

    public VersionHistory(BudgetPlan plan) {
        this.plan = plan;
    }

    public void save() {
        versions.push(plan.save());
    }

    public void goBack() {
        if (!versions.isEmpty()) {
            plan.restore(versions.pop());
        }
    }
}
