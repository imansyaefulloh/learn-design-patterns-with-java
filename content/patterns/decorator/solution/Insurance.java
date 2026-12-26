/** Costs a tenth of everything it covers, so it matters what it is wrapped around. */
public class Insurance extends ParcelExtra {

    public Insurance(Parcel inner) {
        super(inner);
    }

    @Override
    public String description() {
        return inner.description() + ", insured";
    }

    @Override
    public int priceInCents() {
        return inner.priceInCents() + inner.priceInCents() / 10;
    }
}
