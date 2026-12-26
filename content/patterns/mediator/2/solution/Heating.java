public class Heating {

    private boolean on = true;

    public void set(boolean wanted) {
        if (wanted != on) {
            on = wanted;
            System.out.println("  Heating: " + (on ? "on" : "off"));
        }
    }
}
