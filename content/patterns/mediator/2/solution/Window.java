public class Window {

    private final HomeControl control;

    public Window(HomeControl control) {
        this.control = control;
    }

    public void open() {
        System.out.println("Window opened");
        control.windowOpened();
    }

    /** The window has a motor, so it can close when it rains. */
    public void close() {
        System.out.println("Window closed");
        control.windowClosed();
    }
}
