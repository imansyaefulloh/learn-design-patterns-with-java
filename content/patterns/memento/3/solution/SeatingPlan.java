import java.util.Map;
import java.util.TreeMap;

public class SeatingPlan {

    private final Map<String, Integer> tables = new TreeMap<>();

    public void seat(String guest, int table) {
        tables.put(guest, table);
    }

    public Snapshot save() {
        return new Snapshot(tables);
    }

    public void restore(Snapshot snapshot) {
        tables.clear();
        tables.putAll(snapshot.tables());
    }

    @Override
    public String toString() {
        return tables.toString();
    }
}
