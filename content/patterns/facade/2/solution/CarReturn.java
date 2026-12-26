/** Everything that has to happen when a car comes back, in the right order. */
public class CarReturn {

    private final Fleet fleet = new Fleet();
    private final FuelGauge fuelGauge = new FuelGauge();
    private final Billing billing = new Billing();

    /** Returns the total in cents. */
    public int complete(String plate, int mileage) {
        int kilometers = mileage - fleet.mileageOf(plate);
        fleet.recordMileage(plate, mileage);
        int liters = fuelGauge.missingLiters(plate);
        int cents = billing.bill(plate, kilometers, liters);
        fleet.release(plate);
        return cents;
    }
}
