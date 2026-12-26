public class ExpressShipping implements ShippingMethod {

    @Override
    public String name() {
        return "express";
    }

    @Override
    public int costInCents(Parcel parcel) {
        int cost = 899 + 2 * parcel.distanceKm();
        return parcel.fragile() ? cost + 300 : cost;
    }

    @Override
    public int deliveryDays(Parcel parcel) {
        return 1;
    }
}
