/** Knows all devices, and the rules that connect them. */
public class HomeControl {

    private final Lamp lamp;
    private final Heating heating;
    private boolean somebodyHome = true;
    private boolean windowOpen = false;

    public HomeControl(Lamp lamp, Heating heating) {
        this.lamp = lamp;
        this.heating = heating;
    }

    public void doorLocked() {
        somebodyHome = false;
        lamp.turnOff();
        updateHeating();
    }

    public void doorUnlocked() {
        somebodyHome = true;
        updateHeating();
    }

    public void windowOpened() {
        windowOpen = true;
        updateHeating();
    }

    public void windowClosed() {
        windowOpen = false;
        updateHeating();
    }

    private void updateHeating() {
        heating.set(somebodyHome && !windowOpen);
    }
}
