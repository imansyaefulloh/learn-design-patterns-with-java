public class Seat {

    private final int row;
    private final int number;
    private final SeatCategory category;

    public Seat(int row, int number) {
        this.row = row;
        this.number = number;
        if (row <= 10) {
            this.category = new SeatCategory("Front", 9000, "gold", "Close to the action");
        } else if (row <= 60) {
            this.category = new SeatCategory("Middle", 6000, "blue", "The best overview");
        } else {
            this.category = new SeatCategory("Back", 3000, "gray", "Good value");
        }
    }

    public int priceInCents() {
        return category.priceInCents();
    }

    public String describe() {
        return "Row " + row + ", seat " + number + ": " + category.label();
    }
}
