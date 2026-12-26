public class BoxOffice {

    private final Theater theater;

    public BoxOffice(Theater theater) {
        this.theater = theater;
    }

    public int countFree() {
        int count = 0;
        for (Seat seat : theater) {
            if (seat.free()) {
                count++;
            }
        }
        return count;
    }

    public String firstFree() {
        for (Seat seat : theater) {
            if (seat.free()) {
                return seat.name();
            }
        }
        return "none";
    }
}
