public class SceneButtons {

    private final Home home;
    private int brightnessBefore;

    public SceneButtons(Home home) {
        this.home = home;
    }

    public void eveningOn() {
        brightnessBefore = home.brightness();
        home.setBrightness(20);
        home.setBlinds(true);
        home.setMusic(true);
    }

    /** Has to undo everything that eveningOn does. */
    public void eveningOff() {
        home.setMusic(false);
        home.setBrightness(brightnessBefore);
    }
}
