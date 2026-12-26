/** From the supplier. We can't change this class. */
public class WallThermometer {

    private final int value;

    public WallThermometer(int value) {
        this.value = value;
    }

    /** The temperature in tenths of a degree Fahrenheit. */
    public int readValue() {
        return value;
    }
}
