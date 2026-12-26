public class Main {

    public static void main(String[] args) {
        Planner planner = new Planner(new SeatingPlan());

        planner.seat("Aunt Rosa", 1);
        planner.seat("Uncle Finn", 1);
        planner.seat("Uncle Finn", 3);
        planner.undo();
        planner.undo();
        planner.redo();
    }
}
