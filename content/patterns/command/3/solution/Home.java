/** The devices of a home. */
public class Home {

    private int brightness = 60;

    public int brightness() {
        return brightness;
    }

    public void setBrightness(int percent) {
        brightness = percent;
        System.out.println("  Lamp at " + percent + "%");
    }

    public void setBlinds(boolean closed) {
        System.out.println("  Blinds " + (closed ? "closed" : "open"));
    }

    public void setMusic(boolean on) {
        System.out.println("  Music " + (on ? "on" : "off"));
    }
}
