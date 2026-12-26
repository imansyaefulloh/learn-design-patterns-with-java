public class AdviceReport {

    public String adviceFor(Device device) {
        // No default branch: a new kind of device must not be forgotten here.
        return switch (device) {
            case Fridge(int kwhPerYear) -> kwhPerYear > 150 ? "replace it with a newer one" : "keep it";
            case Lamp(int watts, int hoursPerDay) -> watts > 15 ? "use an LED instead" : "keep it";
            case SolarPanel(int kwhPerYear) -> "clean it twice a year";
        };
    }
}
