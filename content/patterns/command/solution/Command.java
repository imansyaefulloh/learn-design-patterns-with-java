/** One action, with everything needed to do it and to take it back. */
public interface Command {

    void execute();

    void undo();
}
