import java.util.List;

public class Main {

    public static void main(String[] args) {
        // Built from the last step to the first.
        ApprovalStep finance = new Approver("by the finance team", 500_000, null);
        ApprovalStep teamLead = new Approver("by the team lead", 50_000, finance);
        ApprovalStep automatic = new Approver("automatically", 5_000, teamLead);
        ApprovalStep firstStep = new ReceiptCheck(automatic);

        List<Expense> expenses = List.of(
            new Expense("Coffee for guests", 1_200, true),
            new Expense("Train ticket", 18_000, true),
            new Expense("Taxi", 2_500, false),
            new Expense("New laptops", 320_000, true),
            new Expense("Company boat", 9_000_000, true));

        for (Expense expense : expenses) {
            System.out.println(expense.reason() + ": " + firstStep.decide(expense));
        }
    }
}
