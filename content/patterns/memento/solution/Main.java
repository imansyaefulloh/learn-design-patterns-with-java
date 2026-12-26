public class Main {

    public static void main(String[] args) {
        BudgetPlan plan = new BudgetPlan();
        VersionHistory history = new VersionHistory(plan);
        plan.setAmount("Food", 400);
        plan.setAmount("Rent", 900);
        plan.setNote("(careful plan)");
        plan.print();

        history.save();

        plan.setAmount("Travel", 700);
        plan.setNote("(dream plan)");
        plan.print();

        // Too expensive. Go back.
        history.goBack();
        plan.print();
    }
}
