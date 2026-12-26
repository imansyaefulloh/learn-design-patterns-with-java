import java.time.LocalDate;
import java.util.List;

public class Calendar {

    private final Repeating event;

    public Calendar(Repeating event) {
        this.event = event;
    }

    public List<LocalDate> nextThree() {
        return event.dates().subList(0, 3);
    }

    public LocalDate firstAfter(LocalDate day) {
        for (LocalDate date : event.dates()) {
            if (date.isAfter(day)) {
                return date;
            }
        }
        throw new IllegalStateException("100 dates were not enough");
    }
}
