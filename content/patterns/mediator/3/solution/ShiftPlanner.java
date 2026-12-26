import java.util.ArrayList;
import java.util.List;

/** Knows everybody, so that the nurses don't have to know each other. */
public class ShiftPlanner {

    private final List<Nurse> nurses = new ArrayList<>();

    public void add(Nurse nurse) {
        nurses.add(nurse);
    }

    /** Returns false if nobody is free on that day. */
    public boolean findReplacement(Nurse asking, String day) {
        for (Nurse nurse : nurses) {
            if (nurse != asking && nurse.canWork(day)) {
                System.out.println(day + ": " + nurse.name() + " works for " + asking.name());
                return true;
            }
        }
        return false;
    }
}
