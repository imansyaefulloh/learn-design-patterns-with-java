import java.util.Map;

public class Main {

    public static void main(String[] args) {
        BudgetPlan plan = new BudgetPlan();
        plan.getAmounts().put("Food", 400);
        plan.getAmounts().put("Rent", 900);
        plan.setNote("(careful plan)");
        plan.print();

        // Save the plan before trying something out.
        Map<String, Integer> savedAmounts = plan.getAmounts();

        plan.getAmounts().put("Travel", 700);
        plan.setNote("(dream plan)");
        plan.print();

        // Too expensive. Go back.
        plan.setAmounts(savedAmounts);
        plan.print();
    }
}
