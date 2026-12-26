/** One way to ship a parcel. Everything about that way lives in one class. */
public interface ShippingMethod {

    String name();

    int costInCents(Parcel parcel);

    int deliveryDays(Parcel parcel);
}
