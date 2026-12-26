import java.util.List;
import java.util.Locale;

public class Greenhouse {

    private final List<Thermometer> thermometers;
    private final WallThermometer wallThermometer;

    public Greenhouse(List<Thermometer> thermometers, WallThermometer wallThermometer) {
        this.thermometers = thermometers;
        this.wallThermometer = wallThermometer;
    }

    public void check() {
        double highest = 0;
        for (Thermometer thermometer : thermometers) {
            print(thermometer.place(), thermometer.celsius());
            highest = Math.max(highest, thermometer.celsius());
        }

        double wall = (wallThermometer.readValue() / 10.0 - 32) * 5 / 9;
        print("back wall", wall);
        highest = Math.max(highest, wall);

        System.out.println(highest > 24 ? "Open the window" : "Keep the window closed");
    }

    private void print(String place, double celsius) {
        System.out.println(place + ": " + String.format(Locale.ROOT, "%.1f", celsius) + " °C");
    }
}
