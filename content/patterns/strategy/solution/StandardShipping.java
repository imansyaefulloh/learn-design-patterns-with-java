public class StandardShipping implements ShippingMethod {

    @Override
    public String name() {
        return "standard";
    }

    @Override
    public int costInCents(Parcel parcel) {
        return parcel.weightGrams() > 2000 ? 749 : 499;
    }

    @Override
    public int deliveryDays(Parcel parcel) {
        return parcel.distanceKm() > 500 ? 5 : 3;
    }
}
