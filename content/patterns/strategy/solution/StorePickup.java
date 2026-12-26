public class StorePickup implements ShippingMethod {

    @Override
    public String name() {
        return "pickup";
    }

    @Override
    public int costInCents(Parcel parcel) {
        return 0;
    }

    @Override
    public int deliveryDays(Parcel parcel) {
        return 0;
    }
}
