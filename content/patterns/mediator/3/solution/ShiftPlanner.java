import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** Sees all nurses and all swaps, so it can share the extra shifts fairly. */
public class ShiftPlanner {

    private final List<Nurse> nurses = new ArrayList<>();
    private final Map<Nurse, Integer> timesHelped = new HashMap<>();

    public void add(Nurse nurse) {
        nurses.add(nurse);
        timesHelped.put(nurse, 0);
    }

    /** Returns false if nobody is free on that day. */
    public boolean findReplacement(Nurse asking, String day) {
        Nurse best = null;
        for (Nurse nurse : nurses) {
            if (nurse == asking || !nurse.canWork(day)) {
                continue;
            }
            if (best == null || timesHelped.get(nurse) < timesHelped.get(best)) {
                best = nurse;
            }
        }
        if (best == null) {
            return false;
        }
        timesHelped.merge(best, 1, Integer::sum);
        System.out.println(day + ": " + best.name() + " works for " + asking.name());
        return true;
    }
}
