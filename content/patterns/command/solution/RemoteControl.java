import java.util.ArrayDeque;
import java.util.Deque;

/** Runs commands and remembers them. Knows nothing about robots or shelves. */
public class RemoteControl {

    private final Deque<Command> history = new ArrayDeque<>();

    public void run(Command command) {
        command.execute();
        history.push(command);
    }

    public void undo() {
        System.out.print("Undo: ");
        if (history.isEmpty()) {
            System.out.println("nothing to undo");
            return;
        }
        history.pop().undo();
    }
}
