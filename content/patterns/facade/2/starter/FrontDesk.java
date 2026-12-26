public class FrontDesk {

    private final Fleet fleet = new Fleet();
    private final FuelGauge fuelGauge = new FuelGauge();
    private final Billing billing = new Billing();

    public void returnCar(String customer, String plate, int mileage) {
        System.out.println("Welcome back, " + customer + "!");

        int kilometers = mileage - fleet.mileageOf(plate);
        fleet.recordMileage(plate, mileage);
        int liters = fuelGauge.missingLiters(plate);
        int cents = billing.bill(plate, kilometers, liters);
        fleet.release(plate);

        System.out.printf("Your total is $%d.%02d%n", cents / 100, cents % 100);
    }
}
