import java.util.Map;
import java.util.TreeMap;

public class SeatingPlan {

    private final Map<String, Integer> tables = new TreeMap<>();

    public void seat(String guest, int table) {
        tables.put(guest, table);
    }

    public void remove(String guest) {
        tables.remove(guest);
    }

    public Integer tableOf(String guest) {
        return tables.get(guest);
    }

    @Override
    public String toString() {
        return tables.toString();
    }
}
