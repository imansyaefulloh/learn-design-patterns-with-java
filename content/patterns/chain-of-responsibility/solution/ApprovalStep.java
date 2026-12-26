/** One step on the way to a decision. It decides, or passes the expense on. */
public abstract class ApprovalStep {

    private final ApprovalStep next;

    /** Use null for the last step. */
    protected ApprovalStep(ApprovalStep next) {
        this.next = next;
    }

    public abstract String decide(Expense expense);

    protected String passOn(Expense expense) {
        if (next == null) {
            return "rejected: nobody may approve this amount";
        }
        return next.decide(expense);
    }
}
