public class GiftWrap extends ParcelExtra {

    public GiftWrap(Parcel inner) {
        super(inner);
    }

    @Override
    public String description() {
        return inner.description() + ", gift wrapped";
    }

    @Override
    public int priceInCents() {
        return inner.priceInCents() + 350;
    }
}
