public class CloseBlinds implements Action {

    private final Home home;

    public CloseBlinds(Home home) {
        this.home = home;
    }

    @Override
    public void run() {
        home.setBlinds(true);
    }

    @Override
    public void undo() {
        home.setBlinds(false);
    }
}
