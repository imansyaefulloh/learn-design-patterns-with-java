public class ShippingCalculator {

    public int costInCents(String method, Parcel parcel) {
        if (method.equals("standard")) {
            int cost = 499;
            if (parcel.weightGrams() > 2000) {
                cost += 250;
            }
            return cost;
        } else if (method.equals("express")) {
            int cost = 899 + 2 * parcel.distanceKm();
            if (parcel.fragile()) {
                cost += 300;
            }
            return cost;
        } else if (method.equals("pickup")) {
            return 0;
        }
        throw new IllegalArgumentException("Unknown shipping method: " + method);
    }

    // The same list of methods again. Miss one here and it only fails at runtime.
    public int deliveryDays(String method, Parcel parcel) {
        if (method.equals("standard")) {
            return parcel.distanceKm() > 500 ? 5 : 3;
        } else if (method.equals("express")) {
            return 1;
        } else if (method.equals("pickup")) {
            return 0;
        }
        throw new IllegalArgumentException("Unknown shipping method: " + method);
    }
}
