public class Theater {

    // null means that a pillar stands there.
    private final Seat[][] seats = {
            {null, new Seat("A2", false), new Seat("A3", false), null},
            {new Seat("B1", false), new Seat("B2", true), new Seat("B3", true), new Seat("B4", false)},
            {new Seat("C1", true), null, null, new Seat("C4", true)}
    };

    public Seat[][] seats() {
        return seats;
    }
}
