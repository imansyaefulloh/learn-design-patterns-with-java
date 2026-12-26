import java.util.List;

/** Several actions behind one button. A scene can contain other scenes. */
public class Scene implements Action {

    private final List<Action> actions;

    public Scene(List<Action> actions) {
        this.actions = List.copyOf(actions);
    }

    @Override
    public void run() {
        actions.forEach(Action::run);
    }

    /** Backwards, so that every action finds things the way it left them. */
    @Override
    public void undo() {
        actions.reversed().forEach(Action::undo);
    }
}
