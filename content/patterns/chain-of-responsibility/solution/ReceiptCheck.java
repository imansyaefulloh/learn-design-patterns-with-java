public class ReceiptCheck extends ApprovalStep {

    public ReceiptCheck(ApprovalStep next) {
        super(next);
    }

    @Override
    public String decide(Expense expense) {
        return expense.hasReceipt() ? passOn(expense) : "rejected: receipt missing";
    }
}
