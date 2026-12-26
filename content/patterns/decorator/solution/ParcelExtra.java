/** Something added to a parcel. It wraps a parcel, and is a parcel itself. */
public abstract class ParcelExtra implements Parcel {

    protected final Parcel inner;

    protected ParcelExtra(Parcel inner) {
        this.inner = inner;
    }
}
