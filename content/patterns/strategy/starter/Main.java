public class Main {

    public static void main(String[] args) {
        Parcel vase = new Parcel(2400, 620, true);
        ShippingCalculator calculator = new ShippingCalculator();

        for (String method : new String[] {"standard", "express", "pickup"}) {
            int cost = calculator.costInCents(method, vase);
            int days = calculator.deliveryDays(method, vase);
            System.out.println(method + ": " + dollars(cost) + ", days: " + days);
        }
    }

    private static String dollars(int cents) {
        return String.format("$%d.%02d", cents / 100, cents % 100);
    }
}
