/** Approves everything up to a limit. */
public class Approver extends ApprovalStep {

    private final String approval;
    private final int limitInCents;

    public Approver(String approval, int limitInCents, ApprovalStep next) {
        super(next);
        this.approval = approval;
        this.limitInCents = limitInCents;
    }

    @Override
    public String decide(Expense expense) {
        return expense.amountInCents() <= limitInCents ? "approved " + approval : passOn(expense);
    }
}
