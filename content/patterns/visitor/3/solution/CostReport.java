public class CostReport {

    private static final int CENTS_PER_KWH = 30;

    public int dollarsPerYear(Device device) {
        int kwh = switch (device) {
            case Fridge(int kwhPerYear) -> kwhPerYear;
            case Lamp(int watts, int hoursPerDay) -> watts * hoursPerDay * 365 / 1000;
            case SolarPanel(int kwhPerYear) -> -kwhPerYear;
        };
        return kwh * CENTS_PER_KWH / 100;
    }
}
