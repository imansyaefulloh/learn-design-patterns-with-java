/** Hands out the shared categories. */
public class SeatCategories {

    private static final SeatCategory FRONT = new SeatCategory("Front", 9000, "gold", "Close to the action");
    private static final SeatCategory MIDDLE = new SeatCategory("Middle", 6000, "blue", "The best overview");
    private static final SeatCategory BACK = new SeatCategory("Back", 3000, "gray", "Good value");

    private SeatCategories() {
    }

    public static SeatCategory forRow(int row) {
        if (row <= 10) {
            return FRONT;
        }
        return row <= 60 ? MIDDLE : BACK;
    }
}
