import java.util.List;
import java.util.Locale;

public class Greenhouse {

    private final List<Thermometer> thermometers;

    public Greenhouse(List<Thermometer> thermometers) {
        this.thermometers = thermometers;
    }

    public void check() {
        double highest = 0;
        for (Thermometer thermometer : thermometers) {
            print(thermometer.place(), thermometer.celsius());
            highest = Math.max(highest, thermometer.celsius());
        }
        System.out.println(highest > 24 ? "Open the window" : "Keep the window closed");
    }

    private void print(String place, double celsius) {
        System.out.println(place + ": " + String.format(Locale.ROOT, "%.1f", celsius) + " °C");
    }
}
