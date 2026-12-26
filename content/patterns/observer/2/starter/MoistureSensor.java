public class MoistureSensor {

    private int moisture;
    private int questions;

    /** Called by the hardware. */
    public void measure(int moisture) {
        this.moisture = moisture;
    }

    public int read() {
        questions++;
        return moisture;
    }

    public int questions() {
        return questions;
    }
}
