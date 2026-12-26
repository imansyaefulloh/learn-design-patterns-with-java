public class ExpenseDesk {

    public String decide(Expense expense) {
        if (!expense.hasReceipt()) {
            return "rejected: receipt missing";
        } else {
            if (expense.amountInCents() <= 5_000) {
                return "approved automatically";
            } else {
                if (expense.amountInCents() <= 50_000) {
                    return "approved by the team lead";
                } else {
                    if (expense.amountInCents() <= 500_000) {
                        return "approved by the finance team";
                    } else {
                        return "rejected: nobody may approve this amount";
                    }
                }
            }
        }
    }
}
