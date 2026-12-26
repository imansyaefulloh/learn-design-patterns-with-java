import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class Repeating {

    private final LocalDate first;
    private final int days;
    private int calculated;

    public Repeating(LocalDate first, int days) {
        this.first = first;
        this.days = days;
    }

    /** It never ends, so we stop at 100. That should be enough. */
    public List<LocalDate> dates() {
        List<LocalDate> dates = new ArrayList<>();
        LocalDate date = first;
        for (int i = 0; i < 100; i++) {
            dates.add(date);
            date = date.plusDays(days);
            calculated++;
        }
        return dates;
    }

    public int calculated() {
        return calculated;
    }
}
