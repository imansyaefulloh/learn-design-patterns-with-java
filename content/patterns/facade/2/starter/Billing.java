public class Billing {

    private static final int CENTS_PER_KM = 25;
    private static final int CENTS_PER_LITER = 200;

    public int bill(String plate, int kilometers, int liters) {
        int cents = kilometers * CENTS_PER_KM + liters * CENTS_PER_LITER;
        System.out.println("  Billing: " + kilometers + " km and " + liters + " liters for " + plate);
        return cents;
    }
}
