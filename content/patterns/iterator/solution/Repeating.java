import java.time.LocalDate;
import java.util.Iterator;

/** Dates with the same distance between them. They never end, so every loop needs its own exit. */
public class Repeating implements Iterable<LocalDate> {

    private final LocalDate first;
    private final int days;
    private int calculated;

    public Repeating(LocalDate first, int days) {
        this.first = first;
        this.days = days;
    }

    /** A new iterator each time, so every loop starts at the first date. */
    @Override
    public Iterator<LocalDate> iterator() {
        return new DateIterator();
    }

    public int calculated() {
        return calculated;
    }

    /** Remembers one position: the date that comes next. */
    private class DateIterator implements Iterator<LocalDate> {

        private LocalDate upcoming = first;

        @Override
        public boolean hasNext() {
            return true;
        }

        @Override
        public LocalDate next() {
            LocalDate date = upcoming;
            upcoming = upcoming.plusDays(days);
            calculated++;
            return date;
        }
    }
}
