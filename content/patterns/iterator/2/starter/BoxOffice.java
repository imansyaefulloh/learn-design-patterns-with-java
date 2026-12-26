public class BoxOffice {

    private final Theater theater;

    public BoxOffice(Theater theater) {
        this.theater = theater;
    }

    public int countFree() {
        int count = 0;
        for (Seat[] row : theater.seats()) {
            for (Seat seat : row) {
                if (seat != null && seat.free()) {
                    count++;
                }
            }
        }
        return count;
    }

    public String firstFree() {
        for (Seat[] row : theater.seats()) {
            for (Seat seat : row) {
                if (seat != null && seat.free()) {
                    return seat.name();
                }
            }
        }
        return "none";
    }
}
