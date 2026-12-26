public class Planner {

    private final SeatingPlan plan;
    private String lastGuest;
    private Integer lastTable;

    public Planner(SeatingPlan plan) {
        this.plan = plan;
    }

    public void seat(String guest, int table) {
        lastGuest = guest;
        lastTable = plan.tableOf(guest);
        plan.seat(guest, table);
        System.out.println("Seat: " + plan);
    }

    public void undo() {
        if (lastGuest == null) {
            System.out.println("Undo: nothing to undo");
            return;
        }
        if (lastTable == null) {
            plan.remove(lastGuest);
        } else {
            plan.seat(lastGuest, lastTable);
        }
        lastGuest = null;
        System.out.println("Undo: " + plan);
    }
}
