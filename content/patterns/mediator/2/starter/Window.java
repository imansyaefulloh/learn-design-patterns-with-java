public class Window {

    private final Heating heating;

    public Window(Heating heating) {
        this.heating = heating;
    }

    public void open() {
        System.out.println("Window opened");
        heating.set(false);
    }

    /** The window has a motor, so it can close when it rains. */
    public void close() {
        System.out.println("Window closed");
        heating.set(true);
    }
}
