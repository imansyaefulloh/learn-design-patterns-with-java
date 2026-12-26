import java.util.ArrayDeque;
import java.util.Deque;

/** Keeps snapshots for undo and redo. Doesn't care what is in them. */
public class History {

    private final Deque<Snapshot> undo = new ArrayDeque<>();
    private final Deque<Snapshot> redo = new ArrayDeque<>();

    /** Call this before every change. */
    public void remember(Snapshot current) {
        undo.push(current);
        redo.clear();
    }

    /** Returns the state to go back to, or the current one if there is none. */
    public Snapshot undo(Snapshot current) {
        return step(undo, redo, current);
    }

    public Snapshot redo(Snapshot current) {
        return step(redo, undo, current);
    }

    private Snapshot step(Deque<Snapshot> from, Deque<Snapshot> to, Snapshot current) {
        if (from.isEmpty()) {
            return current;
        }
        to.push(current);
        return from.pop();
    }
}
