import java.util.Map;

/** The complete plan at one moment. Never changes. */
public record Snapshot(Map<String, Integer> tables) {

    public Snapshot {
        tables = Map.copyOf(tables);
    }
}
