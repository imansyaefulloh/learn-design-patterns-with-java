import java.util.List;

public class Main {

    public static void main(String[] args) {
        ExpenseDesk desk = new ExpenseDesk();
        List<Expense> expenses = List.of(
            new Expense("Coffee for guests", 1_200, true),
            new Expense("Train ticket", 18_000, true),
            new Expense("Taxi", 2_500, false),
            new Expense("New laptops", 320_000, true),
            new Expense("Company boat", 9_000_000, true));

        for (Expense expense : expenses) {
            System.out.println(expense.reason() + ": " + desk.decide(expense));
        }
    }
}
