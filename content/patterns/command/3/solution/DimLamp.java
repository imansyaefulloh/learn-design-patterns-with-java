public class DimLamp implements Action {

    private final Home home;
    private final int percent;
    private int before;

    public DimLamp(Home home, int percent) {
        this.home = home;
        this.percent = percent;
    }

    @Override
    public void run() {
        before = home.brightness();
        home.setBrightness(percent);
    }

    @Override
    public void undo() {
        home.setBrightness(before);
    }
}
