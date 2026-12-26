import java.util.Iterator;
import java.util.NoSuchElementException;

public class Theater implements Iterable<Seat> {

    // null means that a pillar stands there.
    private final Seat[][] seats = {
            {null, new Seat("A2", false), new Seat("A3", false), null},
            {new Seat("B1", false), new Seat("B2", true), new Seat("B3", true), new Seat("B4", false)},
            {new Seat("C1", true), null, null, new Seat("C4", true)}
    };

    @Override
    public Iterator<Seat> iterator() {
        return new SeatIterator();
    }

    /** Goes row by row and skips the pillars. */
    private class SeatIterator implements Iterator<Seat> {

        private int row = 0;
        private int column = 0;

        SeatIterator() {
            skipToSeat();
        }

        @Override
        public boolean hasNext() {
            return row < seats.length;
        }

        @Override
        public Seat next() {
            if (!hasNext()) {
                throw new NoSuchElementException();
            }
            Seat seat = seats[row][column];
            column++;
            skipToSeat();
            return seat;
        }

        /** Moves on until the position is a real seat, or the end. */
        private void skipToSeat() {
            while (row < seats.length) {
                if (column == seats[row].length) {
                    row++;
                    column = 0;
                } else if (seats[row][column] == null) {
                    column++;
                } else {
                    return;
                }
            }
        }
    }
}
