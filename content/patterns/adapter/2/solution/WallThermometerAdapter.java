/** Makes the old thermometer look like any other, and speak Celsius. */
public class WallThermometerAdapter implements Thermometer {

    private final String place;
    private final WallThermometer thermometer;

    public WallThermometerAdapter(String place, WallThermometer thermometer) {
        this.place = place;
        this.thermometer = thermometer;
    }

    @Override
    public String place() {
        return place;
    }

    @Override
    public double celsius() {
        double fahrenheit = thermometer.readValue() / 10.0;
        return (fahrenheit - 32) * 5 / 9;
    }
}
