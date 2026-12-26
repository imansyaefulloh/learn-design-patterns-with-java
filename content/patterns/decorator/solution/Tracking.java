public class Tracking extends ParcelExtra {

    public Tracking(Parcel inner) {
        super(inner);
    }

    @Override
    public String description() {
        return inner.description() + ", tracked";
    }

    @Override
    public int priceInCents() {
        return inner.priceInCents() + 150;
    }
}
