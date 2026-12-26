public class PlayMusic implements Action {

    private final Home home;

    public PlayMusic(Home home) {
        this.home = home;
    }

    @Override
    public void run() {
        home.setMusic(true);
    }

    @Override
    public void undo() {
        home.setMusic(false);
    }
}
