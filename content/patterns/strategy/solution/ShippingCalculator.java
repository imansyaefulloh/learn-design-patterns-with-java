/** Knows how to present a quote, but not how any shipping method works. */
public class ShippingCalculator {

    public String quote(ShippingMethod method, Parcel parcel) {
        int cents = method.costInCents(parcel);
        return String.format("%s: $%d.%02d, days: %d",
            method.name(), cents / 100, cents % 100, method.deliveryDays(parcel));
    }
}
