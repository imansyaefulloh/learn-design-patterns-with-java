public class CostReport {

    private static final int CENTS_PER_KWH = 30;

    public int dollarsPerYear(Device device) {
        int kwh = 0;
        if (device instanceof Fridge fridge) {
            kwh = fridge.kwhPerYear();
        } else if (device instanceof Lamp lamp) {
            kwh = lamp.watts() * lamp.hoursPerDay() * 365 / 1000;
        } else if (device instanceof SolarPanel panel) {
            kwh = -panel.kwhPerYear();
        }
        return kwh * CENTS_PER_KWH / 100;
    }
}
