/** Holds only what is different for every seat, plus a reference to what is shared. */
public class Seat {

    private final int row;
    private final int number;
    private final SeatCategory category;

    public Seat(int row, int number) {
        this.row = row;
        this.number = number;
        this.category = SeatCategories.forRow(row);
    }

    public int priceInCents() {
        return category.priceInCents();
    }

    public String describe() {
        return "Row " + row + ", seat " + number + ": " + category.label();
    }
}
