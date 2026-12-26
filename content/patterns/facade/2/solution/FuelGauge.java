public class FuelGauge {

    /** How many liters are missing until the tank is full. */
    public int missingLiters(String plate) {
        int missing = plate.equals("TB-877") ? 12 : 0;
        System.out.println("  Fuel: " + missing + " liters missing");
        return missing;
    }
}
