import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class Calendar {

    private final Repeating event;

    public Calendar(Repeating event) {
        this.event = event;
    }

    public List<LocalDate> nextThree() {
        List<LocalDate> dates = new ArrayList<>();
        for (LocalDate date : event) {
            dates.add(date);
            if (dates.size() == 3) {
                break;
            }
        }
        return dates;
    }

    public LocalDate firstAfter(LocalDate day) {
        for (LocalDate date : event) {
            if (date.isAfter(day)) {
                return date;
            }
        }
        throw new IllegalStateException("Can't happen, the dates never end");
    }
}
