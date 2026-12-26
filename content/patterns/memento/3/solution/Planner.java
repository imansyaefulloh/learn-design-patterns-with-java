public class Planner {

    private final SeatingPlan plan;
    private final History history = new History();

    public Planner(SeatingPlan plan) {
        this.plan = plan;
    }

    public void seat(String guest, int table) {
        history.remember(plan.save());
        plan.seat(guest, table);
        System.out.println("Seat: " + plan);
    }

    public void undo() {
        plan.restore(history.undo(plan.save()));
        System.out.println("Undo: " + plan);
    }

    public void redo() {
        plan.restore(history.redo(plan.save()));
        System.out.println("Redo: " + plan);
    }
}
